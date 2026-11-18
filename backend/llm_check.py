"""Startup validation for LLM_MODEL.

The chat endpoint fails at request time with an opaque provider error when
LLM_MODEL names a model the provider does not serve. This module validates
the configured model against the provider's catalog during application
startup: a misconfiguration aborts the boot with a clear, actionable
message, while transient catalog/network problems only warn (fail-soft) so
an outage cannot prevent the service from starting.
"""
import asyncio
import logging
from typing import Awaitable, Callable, Optional, Set

from config import get_settings
from security import mask_pii

logger = logging.getLogger(__name__)


async def validate_llm_model(
    fetch_models: Optional[Callable[[], Awaitable[Set[str]]]] = None,
) -> None:
    """Verify settings.llm_model is served by the provider.

    Args:
        fetch_models: Injectable catalog fetcher for tests. When omitted,
            a real OpenAI-compatible call against Groq is used.
    Raises:
        RuntimeError: when the configured model is absent from the catalog.
    """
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
    except Exception as exc:  # noqa: BLE001 — any catalog failure is fail-soft
        logger.warning(
            "Could not validate LLM_MODEL against provider catalog: %s",
            mask_pii(str(exc)),
        )
        return

    if settings.llm_model not in available:
        raise RuntimeError(
            f"LLM_MODEL '{settings.llm_model}' is not available from the provider. "
            "Set LLM_MODEL in backend/.env to a valid model id (see "
            "ENVIRONMENT_SETUP.md for the documented value)."
        )
    logger.info("LLM_MODEL '%s' validated against provider catalog", settings.llm_model)
