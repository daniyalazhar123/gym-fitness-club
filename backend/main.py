import os
import time
import logging
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from database import init_db
from routers import chat, ingest
from security import (
    get_cors_origins,
    verify_omnidim_webhook,
    verify_stripe_webhook,
    PIISafeFilter,
    mask_pii,
)

# ─── Logging Setup with PII Protection ───
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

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
    # Strip server identification
    response.headers.pop("Server", None)
    response.headers.pop("X-Powered-By", None)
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
    SECURITY: Verifies HMAC-SHA256 signature before processing.
    """
    body = await request.body()
    sig_header = request.headers.get("Stripe-Signature", "")

    if not verify_stripe_webhook(body, sig_header):
        logger.warning("Invalid Stripe webhook signature")
        raise HTTPException(status_code=403, detail="Invalid signature")

    import json
    try:
        payload = json.loads(body)
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid JSON")

    event_type = payload.get("type", "unknown")
    logger.info("Stripe webhook received: %s", event_type)

    # TODO: Process Stripe events
    # e.g., checkout.session.completed, invoice.paid, etc.

    return {"status": "received"}


# ─── Health Check ───
@app.get("/health")
@limiter.limit("30/minute")
async def health(request: Request):
    return {"status": "ok"}
