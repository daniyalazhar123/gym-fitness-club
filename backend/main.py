import os
import time
import logging
from datetime import datetime
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from dotenv import load_dotenv
from config import get_settings
from database import get_pool, init_db
from llm_check import validate_llm_model
from routers import chat, ingest
from security import (
    get_cors_origins,
    verify_omnidim_webhook,
    PIISafeFilter,
    mask_pii,
)

# ─── Logging Setup with PII Protection ───
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

# Load env vars before anything else needs them
load_dotenv()

# Add PII-safe filter to all handlers
pii_filter = PIISafeFilter()
for handler in logging.root.handlers:
    handler.addFilter(pii_filter)

limiter = Limiter(key_func=get_remote_address)


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        await init_db()
        logger.info("Database initialized successfully")
    except Exception as e:
        logger.critical("Database init failed: %s", mask_pii(str(e)))
        raise
    try:
        # Fail fast on a misconfigured LLM_MODEL; transient catalog/network
        # issues only warn inside validate_llm_model (fail-soft).
        await validate_llm_model()
    except Exception as e:
        logger.critical("LLM model validation failed: %s", str(e))
        raise
    yield
    logger.info("Application shutting down")


app = FastAPI(
    title="AURA FITNESS RAG Agent",
    version="1.0.0",
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# ─── CORS: Strict origin validation ───
allowed_origins = get_cors_origins()
logger.info("CORS allowed origins: %s", allowed_origins)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
    # SECURITY: Never allow wildcard origins. Never expose X-API-Key to browser.
)


# ─── Security Headers Middleware ───
@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=(), interest-cohort=()"
    response.headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
    if os.getenv("FORCE_HTTPS", "").lower() == "true":
        response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains; preload"
    # Strip server identification (MutableHeaders uses __delitem__, not pop)
    if "Server" in response.headers:
        del response.headers["Server"]
    if "X-Powered-By" in response.headers:
        del response.headers["X-Powered-By"]
    return response


# ─── Request Logging (PII-safe) ───
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start = time.time()
    # SECURITY: Only log method, path, and status — never body or query params
    response = await call_next(request)
    duration = time.time() - start
    logger.info(
        "%s %s %s %.3fs",
        request.method,
        request.url.path,
        response.status_code,
        duration,
    )
    return response


# ─── Include Routers ───
app.include_router(chat.router)
app.include_router(ingest.router)


# ─── Webhook Endpoints ───

@app.post("/webhooks/omnidim")
@limiter.limit("60/minute")
async def omnidim_webhook(request: Request):
    """
    OmniDimension voice agent webhook receiver.
    SECURITY: Verifies HMAC-SHA256 signature before processing.
    """
    body = await request.body()

    if not verify_omnidim_webhook(body, request):
        logger.warning(
            "Invalid OmniDimension webhook signature from %s",
            mask_pii(request.client.host if request.client else "unknown"),
        )
        raise HTTPException(status_code=403, detail="Invalid signature")

    import json
    try:
        payload = json.loads(body)
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid JSON")

    event_type = payload.get("event_type", "unknown")
    logger.info("OmniDimension webhook received: %s", event_type)

    # TODO: Process the event based on event_type
    # e.g., call.completed, call.recording.ready, etc.

    return {"status": "received"}


@app.post("/webhooks/stripe")
@limiter.limit("60/minute")
async def stripe_webhook(request: Request):
    """
    Stripe payment webhook receiver.

    SECURITY + CORRECTNESS:
    - Signature is verified with Stripe's official SDK
      (stripe.Webhook.construct_event): covers HMAC, timestamp tolerance
      (replay protection) and payload decoding in one audited path.
    - Processing failures return 500 so Stripe retries the delivery instead
      of silently dropping the event (the previous behaviour returned 200 on
      error, permanently losing membership lifecycle updates).
    - Delivery is exactly-once per event id via the stripe_webhook_events
      table (Stripe retries are at-least-once).
    """
    import json
    import stripe

    body = await request.body()
    sig_header = request.headers.get("Stripe-Signature", "")

    settings = get_settings()
    if not settings.stripe_webhook_secret:
        logger.error("STRIPE_WEBHOOK_SECRET not configured — rejecting webhook")
        raise HTTPException(status_code=503, detail="Webhook not configured")

    try:
        event = stripe.Webhook.construct_event(
            body, sig_header, settings.stripe_webhook_secret
        )
    except ValueError:
        logger.warning("Stripe webhook: invalid payload")
        raise HTTPException(status_code=400, detail="Invalid payload")
    except stripe.SignatureVerificationError:
        logger.warning("Stripe webhook: invalid signature")
        raise HTTPException(status_code=403, detail="Invalid signature")

    payload = event.to_dict() if hasattr(event, "to_dict") else json.loads(body)
    event_type = payload.get("type", "unknown")
    event_id = payload.get("id", "")
    logger.info("Stripe webhook received: %s (event=%s)", event_type, event_id)

    try:
        await process_stripe_event(payload)
    except Exception as e:
        # Return 5xx so Stripe retries this event. Do NOT swallow the error —
        # a dropped subscription update means a member keeps or loses access
        # incorrectly and the database diverges from Stripe.
        logger.error("Stripe webhook processing failed: %s", mask_pii(str(e)))
        raise HTTPException(status_code=500, detail="Webhook processing failed")

    return {"status": "received"}


async def process_stripe_event(payload: dict):
    """Process Stripe webhook events and update Neon database.

    Uses the SHARED application pool (database.get_pool) instead of creating
    a new pool per event, and skips events that were already processed
    (idempotency across Stripe's at-least-once retries).
    """
    event_id = payload.get("id", "")
    event_type = payload.get("type", "")
    data = payload.get("data", {}).get("object", {})

    pool = await get_pool()
    async with pool.acquire() as conn:
        # Idempotency gate: claim the event id atomically. If another worker
        # already processed (or is processing) this event, stop here.
        if event_id:
            inserted = await conn.fetchval(
                """
                INSERT INTO stripe_webhook_events (event_id, event_type, processed_at)
                VALUES ($1, $2, NOW())
                ON CONFLICT (event_id) DO NOTHING
                RETURNING event_id
                """,
                event_id,
                event_type,
            )
            if inserted is None:
                logger.info("Stripe event %s already processed — skipping", event_id)
                return

        if event_type == "checkout.session.completed":
            await handle_checkout_completed(conn, data)
        elif event_type == "customer.subscription.updated":
            await handle_subscription_updated(conn, data)
        elif event_type == "customer.subscription.deleted":
            await handle_subscription_deleted(conn, data)
        elif event_type == "invoice.payment_failed":
            await handle_invoice_payment_failed(conn, data)
        else:
            logger.info("Unhandled Stripe event type: %s", event_type)


async def handle_checkout_completed(conn, session: dict):
    """Handle checkout.session.completed - create/update membership."""
    session_id = session.get("id")
    subscription_id = session.get("subscription")
    customer_id = session.get("customer")
    client_reference_id = session.get("client_reference_id")
    customer_email = session.get("customer_email") or session.get("customer_details", {}).get("email")
    metadata = session.get("metadata", {})
    plan = metadata.get("plan", "essential")
    billing_cycle = metadata.get("billing_cycle", "monthly")

    logger.info("Processing checkout completed: session=%s, sub=%s", session_id, subscription_id)

    if not subscription_id or not customer_id:
        logger.warning("Missing subscription or customer ID in checkout session")
        return

    # Get subscription details from Stripe.
    # SECURITY: the SDK call is synchronous HTTP — running it directly inside
    # this coroutine would block the entire event loop for every request.
    # asyncio.to_thread keeps the loop responsive under load.
    import asyncio
    import stripe
    stripe.api_key = get_settings().stripe_secret_key
    try:
        subscription = await asyncio.to_thread(stripe.Subscription.retrieve, subscription_id)
        subscription_dict = subscription.to_dict() if hasattr(subscription, "to_dict") else subscription
    except Exception as e:
        logger.error("Failed to retrieve subscription %s: %s", subscription_id, mask_pii(str(e)))
        raise

    await upsert_membership_from_subscription(
        conn,
        subscription_id=subscription_dict.get("id", subscription_id),
        customer_id=customer_id,
        email=customer_email,
        user_id=client_reference_id,
        plan=plan,
        billing_cycle=billing_cycle,
        subscription=subscription_dict,
    )


async def handle_subscription_updated(conn, subscription: dict):
    """Handle customer.subscription.updated - update membership status."""
    sub_id = subscription.get("id")
    if not sub_id:
        return

    logger.info("Processing subscription updated: %s", sub_id)

    await upsert_membership_from_subscription(
        conn,
        subscription_id=sub_id,
        customer_id=subscription.get("customer"),
        email=subscription.get("customer_email") or subscription.get("items", {}).get("data", [{}])[0].get("price", {}).get("metadata", {}).get("email"),
        user_id=None,  # Don't overwrite existing user_id
        plan=subscription.get("items", {}).get("data", [{}])[0].get("price", {}).get("metadata", {}).get("plan", "essential"),
        billing_cycle=subscription.get("items", {}).get("data", [{}])[0].get("price", {}).get("recurring", {}).get("interval", "monthly"),
        subscription=subscription,
    )


async def handle_subscription_deleted(conn, subscription: dict):
    """Handle customer.subscription.deleted - cancel membership."""
    sub_id = subscription.get("id")
    if not sub_id:
        return

    logger.info("Processing subscription deleted: %s", sub_id)

    await conn.execute(
        """
        UPDATE memberships
        SET status = 'cancelled', updated_at = NOW()
        WHERE stripe_subscription_id = $1
        """,
        sub_id,
    )


async def handle_invoice_payment_failed(conn, invoice: dict):
    """Handle invoice.payment_failed - mark membership as past_due."""
    subscription_id = invoice.get("subscription")
    if not subscription_id:
        return

    logger.info("Processing invoice payment failed for subscription: %s", subscription_id)

    await conn.execute(
        """
        UPDATE memberships
        SET status = 'past_due', updated_at = NOW()
        WHERE stripe_subscription_id = $1
        """,
        subscription_id,
    )


async def upsert_membership_from_subscription(
    conn,
    subscription_id: str,
    customer_id: str | None,
    email: str | None,
    user_id: str | None,
    plan: str,
    billing_cycle: str,
    subscription: dict,
):
    """Insert or update membership from Stripe subscription object."""
    # Extract subscription details
    status = subscription.get("status", "incomplete")
    current_period_end = subscription.get("current_period_end")
    price = subscription.get("items", {}).get("data", [{}])[0].get("price", {})
    price_cents = price.get("unit_amount", 0)
    recurring = price.get("recurring", {})

    # Map Stripe status to our status
    status_map = {
        "active": "active",
        "trialing": "active",
        "past_due": "past_due",
        "canceled": "cancelled",
        "unpaid": "unpaid",
        "incomplete": "inactive",
        "incomplete_expired": "expired",
    }
    mapped_status = status_map.get(status, "inactive")

    # Convert timestamps
    start_date = datetime.fromtimestamp(subscription.get("current_period_start", 0)).strftime("%Y-%m-%d")
    end_date = datetime.fromtimestamp(current_period_end).strftime("%Y-%m-%d") if current_period_end else None
    next_billing_date = datetime.fromtimestamp(current_period_end).strftime("%Y-%m-%d") if current_period_end and billing_cycle == "monthly" else None
    current_period_end_iso = datetime.fromtimestamp(current_period_end).isoformat() if current_period_end else None

    # Get payment method last4 from default payment method
    payment_last_four = None
    if subscription.get("default_payment_method"):
        pm = subscription["default_payment_method"]
        if isinstance(pm, dict) and pm.get("card", {}).get("last4"):
            payment_last_four = pm["card"]["last4"]

    # Upsert membership
    await conn.execute(
        """
        INSERT INTO memberships (
            user_id, email, stripe_customer_id, stripe_subscription_id,
            plan, status, billing_cycle, current_period_end,
            price_cents, start_date, end_date, next_billing_date,
            payment_last_four, created_at, updated_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW(), NOW())
        ON CONFLICT (stripe_subscription_id) DO UPDATE SET
            user_id = COALESCE(EXCLUDED.user_id, memberships.user_id),
            email = COALESCE(EXCLUDED.email, memberships.email),
            stripe_customer_id = COALESCE(EXCLUDED.stripe_customer_id, memberships.stripe_customer_id),
            plan = EXCLUDED.plan,
            status = EXCLUDED.status,
            billing_cycle = EXCLUDED.billing_cycle,
            current_period_end = EXCLUDED.current_period_end,
            price_cents = EXCLUDED.price_cents,
            start_date = EXCLUDED.start_date,
            end_date = EXCLUDED.end_date,
            next_billing_date = EXCLUDED.next_billing_date,
            payment_last_four = COALESCE(EXCLUDED.payment_last_four, memberships.payment_last_four),
            updated_at = NOW()
        """,
        user_id,
        email,
        customer_id,
        subscription_id,
        plan,
        mapped_status,
        billing_cycle,
        current_period_end_iso,
        price_cents,
        start_date,
        end_date,
        next_billing_date,
        payment_last_four,
    )


# ─── Health Check ───
@app.get("/health")
@limiter.limit("30/minute")
async def health(request: Request):
    return {"status": "ok"}
