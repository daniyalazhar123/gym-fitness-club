"""
Security utilities for AURA FITNESS backend.

Provides:
- CORS configuration with strict origin validation
- Webhook signature verification (HMAC-SHA256) for OmniDimension & Stripe
- PII masking for safe logging
- Input sanitization helpers
"""

import hmac
import hashlib
import re
import time
import logging
from typing import Optional
from fastapi import Request, HTTPException
from slowapi import Limiter
from slowapi.util import get_remote_address

logger = logging.getLogger(__name__)


# ─── Shared Proxy-Aware Rate Limiter ───

def get_client_ip(request: Request) -> str:
    """
    Resolve client IP for rate limiting behind reverse proxies
    (Vercel, Render, Cloud Run, or Next.js BFF proxy).
    Uses the rightmost hop in X-Forwarded-For or X-Real-IP before
    falling back to request.client.host via get_remote_address.
    """
    forwarded_for = request.headers.get("X-Forwarded-For", "").strip()
    if forwarded_for:
        parts = [ip.strip() for ip in forwarded_for.split(",") if ip.strip()]
        if parts:
            return parts[-1]

    real_ip = request.headers.get("X-Real-IP", "").strip()
    if real_ip:
        return real_ip

    return get_remote_address(request)


limiter = Limiter(key_func=get_client_ip)


# ─── CORS Configuration ───

def get_cors_origins() -> list[str]:
    """
    Build CORS allow_origins list from environment.
    Returns only explicitly configured, non-empty origins.
    Never returns '*' in production.
    """
    import os

    origins: list[str] = []
    primary = os.getenv("FRONTEND_URL", "").strip()
    extra = os.getenv("CORS_EXTRA_ORIGINS", "").strip()

    if primary:
        origins.append(primary.rstrip("/"))
    if extra:
        for origin in extra.split(","):
            origin = origin.strip().rstrip("/")
            if origin and origin.startswith("http"):
                origins.append(origin)

    if not origins:
        # Safe default — never allow wildcard
        origins = ["http://localhost:3000"]
        logger.warning("No FRONTEND_URL configured, defaulting to localhost:3000")

    return origins


# ─── Webhook Signature Verification ───

def verify_webhook_signature(
    payload_body: bytes,
    signature_header: Optional[str],
    secret: str,
    algorithm: str = "sha256",
) -> bool:
    """
    Verify HMAC-SHA256 webhook signature.
    Used for OmniDimension and Stripe webhook validation.

    Args:
        payload_body: Raw request body bytes
        signature_header: The signature from the request header
        secret: The webhook signing secret
        algorithm: Hash algorithm (default: sha256)

    Returns:
        True if signature is valid, False otherwise
    """
    if not signature_header or not secret:
        return False

    expected = hmac.new(
        secret.encode("utf-8"),
        payload_body,
        getattr(hashlib, algorithm),
    ).hexdigest()

    # Constant-time comparison to prevent timing attacks
    return hmac.compare_digest(expected, signature_header)


def verify_omnidim_webhook(
    payload_body: bytes,
    request: Request,
) -> bool:
    """Verify OmniDimension webhook signature."""
    from config import get_settings
    secret = get_settings().omnidim_webhook_secret
    if not secret:
        logger.warning("OMNIDIM_WEBHOOK_SECRET not configured — skipping verification")
        return False

    # OmniDimension sends signature in X-Webhook-Signature header
    signature = request.headers.get("X-Webhook-Signature", "")
    return verify_webhook_signature(payload_body, signature, secret)


def verify_stripe_webhook(
    payload_body: bytes,
    sig_header: str,
) -> bool:
    """Verify Stripe webhook signature (Stripe-Signature header format)."""
    from config import get_settings
    secret = get_settings().stripe_webhook_secret
    if not secret:
        logger.warning("STRIPE_WEBHOOK_SECRET not configured — skipping verification")
        return False

    # Stripe sends: t=timestamp,v1=signature,v1=signature2
    # We check v1 signatures
    elements = dict(item.split("=", 1) for item in sig_header.split(",") if "=" in item)
    timestamp = elements.get("t", "")
    signature_v1 = elements.get("v1", "")

    if not timestamp or not signature_v1:
        return False

    # SECURITY: Enforce a 5-minute tolerance to prevent replay attacks.
    # Rejects any signed payload whose timestamp is too far from now.
    try:
        ts = int(timestamp)
    except ValueError:
        return False
    if abs(time.time() - ts) > 300:
        logger.warning("Stripe webhook timestamp outside 5-min tolerance — rejected (possible replay)")
        return False

    signed_payload = f"{timestamp}.{payload_body.decode('utf-8')}"
    expected = hmac.new(
        secret.encode("utf-8"),
        signed_payload.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()

    return hmac.compare_digest(expected, signature_v1)


# ─── PII Masking ───

# Patterns for common PII
_PHONE_RE = re.compile(r"(?<!\d)(\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}(?!\d)")
_EMAIL_RE = re.compile(r"([a-zA-Z0-9._%+-]{1,2})[a-zA-Z0-9._%+-]*@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})")
_CARD_RE = re.compile(r"(?<!\d)\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}(?!\d)")
_SSN_RE = re.compile(r"(?<!\d)\d{3}[-\s]?\d{2}[-\s]?\d{4}(?!\d)")


def mask_pii(text: str) -> str:
    """
    Mask PII in log strings to prevent accidental data leakage.
    Emails: j***@example.com
    Phones: ***-***-1234
    Cards: ****-****-****-1234
    """
    def mask_email(m: re.Match) -> str:
        return f"{m.group(1)}***@{m.group(2)}"

    def mask_phone(m: re.Match) -> str:
        digits = re.sub(r"\D", "", m.group(0))
        if len(digits) >= 4:
            return "***-***-" + digits[-4:]
        return "***"

    def mask_card(m: re.Match) -> str:
        digits = re.sub(r"\D", "", m.group(0))
        if len(digits) >= 4:
            return "****-****-****-" + digits[-4:]
        return "****"

    result = _EMAIL_RE.sub(mask_email, text)
    result = _CARD_RE.sub(mask_card, result)
    result = _PHONE_RE.sub(mask_phone, result)
    result = _SSN_RE.sub(lambda m: "***-**-" + m.group(0)[-4:], result)
    return result


class PIISafeFilter(logging.Filter):
    """Logging filter that automatically masks PII in log records."""

    def filter(self, record: logging.LogRecord) -> bool:
        if isinstance(record.msg, str):
            record.msg = mask_pii(record.msg)
        if record.args and isinstance(record.args, tuple):
            record.args = tuple(
                mask_pii(str(a)) if isinstance(a, str) else a
                for a in record.args
            )
        return True


# ─── Input Sanitization ───

def sanitize_text_input(text: str, max_length: int = 5000) -> str:
    """
    Sanitize free-text input to prevent injection attacks.
    - Strips HTML tags
    - Removes null bytes
    - Truncates to max_length
    """
    # Remove null bytes
    text = text.replace("\x00", "")
    # Strip HTML tags (basic protection — use a proper library for rich input)
    text = re.sub(r"<[^>]+>", "", text)
    # Remove control characters except newline and tab
    text = re.sub(r"[\x01-\x08\x0b\x0c\x0e-\x1f\x7f]", "", text)
    return text[:max_length].strip()


def sanitize_metadata(metadata: dict) -> dict:
    """
    Sanitize metadata dictionary for database storage.
    - Only allows string, number, boolean values
    - Truncates string values
    - Limits nesting depth
    """
    sanitized = {}
    for key, value in metadata.items():
        # Only allow safe key patterns
        if not re.match(r"^[a-zA-Z0-9_\-]{1,100}$", str(key)):
            continue
        if isinstance(value, str):
            sanitized[key] = value[:500]
        elif isinstance(value, (int, float)):
            sanitized[key] = value
        elif isinstance(value, bool):
            sanitized[key] = value
        elif isinstance(value, list):
            # Only allow flat lists of strings
            sanitized[key] = [str(v)[:200] for v in value[:20] if isinstance(v, (str, int, float))]
        # Drop dicts and other complex types to prevent nesting attacks
    return sanitized

# === Shared API-key authentication dependency ===
# Single implementation used by every protected FastAPI endpoint (chat + ingest).
# Constant-time comparison prevents key enumeration via response timing.

from fastapi import Header  # noqa: E402
from config import get_settings  # noqa: E402


async def verify_api_key(x_api_key: str = Header(alias="X-API-Key")) -> str:
    """Verify the shared server-to-server API key.

    SECURITY:
    - Fails closed: if API_KEY is not configured the endpoint is unavailable.
    - Uses hmac.compare_digest to prevent timing attacks.
    - Never logs or echoes the key value.
    """
    settings = get_settings()
    if not settings.api_key:
        logger.warning("API_KEY not configured - protected endpoint unavailable")
        raise HTTPException(status_code=503, detail="API not configured")

    if not x_api_key or not hmac.compare_digest(x_api_key, settings.api_key):
        logger.warning("Invalid API key attempt")
        raise HTTPException(status_code=403, detail="Invalid API key")

    return x_api_key
