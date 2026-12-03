"""Startup validation for AI provider credentials and LLM_MODEL.

Validates GROQ_API_KEY, LLM_MODEL, and COHERE_API_KEY during startup:
- Authentication / permission errors (HTTP 401 / 403) NEVER fail-soft: they
  abort startup immediately with a clear RuntimeError (ProviderAuthError).
- Missing models in the provider catalog abort startup with a clear error.
- Genuine transient network outages (DNS/socket/5xx) log a warning so a brief
  upstream blip does not crash-loop an otherwise healthy deployment.
"""
import asyncio
import logging
from typing import Awaitable, Callable, Optional, Set

from openai import AuthenticationError as OpenAIAuthError
from openai import PermissionDeniedError as OpenAIPermissionError

from config import get_settings
from security import mask_pii

logger = logging.getLogger(__name__)


class ProviderAuthError(RuntimeError):
    """Raised when an AI provider rejects credentials with HTTP 401/403."""


def is_auth_error(exc: BaseException) -> bool:
    """Return True if exc represents an HTTP 401/403 credential failure."""
    if isinstance(exc, (ProviderAuthError, OpenAIAuthError, OpenAIPermissionError)):
        return True
    status_code = getattr(exc, "status_code", None)
    if status_code in (401, 403):
        return True
    resp = getattr(exc, "response", None)
    if resp is not None and getattr(resp, "status_code", None) in (401, 403):
        return True
    msg = str(exc).lower()
    auth_markers = (
        "status_code: 401",
        "status code: 401",
        "http 401",
        "error code: 401",
        "invalid api key",
        "invalid_api_key",
        "incorrect api key",
        "invalid api token",
        "unauthorizederror",
    )
    return any(marker in msg for marker in auth_markers)


async def validate_llm_model(
    fetch_models: Optional[Callable[[], Awaitable[Set[str]]]] = None,
) -> None:
    """Verify GROQ_API_KEY is valid (not 401) and settings.llm_model is served."""
    settings = get_settings()
    if fetch_models is None:

        async def fetch_models() -> Set[str]:
            from openai import AsyncOpenAI

            client = AsyncOpenAI(
                base_url="https://api.groq.com/openai/v1",
                api_key=settings.groq_api_key,
            )
            response = await asyncio.wait_for(client.models.list(), timeout=15)
            return {model.id for model in response.data}

    try:
        available = await fetch_models()
    except Exception as exc:  # noqa: BLE001
        if is_auth_error(exc):
            err_msg = (
                f"LLM provider authentication failed (HTTP 401/403). "
                f"GROQ_API_KEY is invalid or revoked: {mask_pii(str(exc))}"
            )
            logger.critical(err_msg)
            raise ProviderAuthError(err_msg) from exc

        logger.warning(
            "Could not validate LLM_MODEL against provider catalog: %s",
            mask_pii(str(exc)),
        )
        return

    if settings.llm_model not in available:
        raise RuntimeError(
            f"LLM_MODEL '{settings.llm_model}' is not available from the provider. "
            "Set LLM_MODEL in backend/.env to a valid model id (e.g. openai/gpt-oss-120b)."
        )
    logger.info("LLM_MODEL '%s' validated against provider catalog", settings.llm_model)


async def validate_cohere_key(
    probe_fn: Optional[Callable[[], Awaitable[None]]] = None,
) -> None:
    """Verify COHERE_API_KEY is accepted by Cohere (fails fast on 401/403)."""
    settings = get_settings()
    if probe_fn is None:

        async def probe_fn() -> None:
            from services.embeddings import embed_query_async

            await asyncio.wait_for(embed_query_async("AURA FITNESS health check"), timeout=15)

    try:
        await probe_fn()
    except Exception as exc:  # noqa: BLE001
        if is_auth_error(exc):
            err_msg = (
                f"Cohere API authentication failed (HTTP 401/403). "
                f"COHERE_API_KEY is invalid or revoked: {mask_pii(str(exc))}"
            )
            logger.critical(err_msg)
            raise ProviderAuthError(err_msg) from exc

        logger.warning(
            "Could not reach Cohere during startup check (transient): %s",
            mask_pii(str(exc)),
        )
        return

    logger.info("Cohere embedding model '%s' validated successfully", settings.embedding_model)
