import cohere
from config import get_settings
from llm_check import ProviderAuthError, is_auth_error

_client: cohere.ClientV2 | None = None
_client_key: str | None = None
_async_client: cohere.AsyncClientV2 | None = None
_async_client_key: str | None = None


def get_cohere() -> cohere.ClientV2:
    global _client, _client_key
    settings = get_settings()
    if _client is None or _client_key != settings.cohere_api_key:
        _client = cohere.ClientV2(api_key=settings.cohere_api_key)
        _client_key = settings.cohere_api_key
    return _client


def get_cohere_async() -> cohere.AsyncClientV2:
    """Async Cohere client — recreated automatically if COHERE_API_KEY rotates."""
    global _async_client, _async_client_key
    settings = get_settings()
    if _async_client is None or _async_client_key != settings.cohere_api_key:
        _async_client = cohere.AsyncClientV2(api_key=settings.cohere_api_key)
        _async_client_key = settings.cohere_api_key
    return _async_client


def embed(texts: list[str]) -> list[list[float]]:
    settings = get_settings()
    client = get_cohere()
    try:
        res = client.embed(
            texts=texts,
            model=settings.embedding_model,
            input_type="search_document",
            embedding_types=["float"],
        )
        return res.embeddings.float_
    except Exception as exc:
        if is_auth_error(exc):
            raise ProviderAuthError(
                "Cohere API authentication failed (HTTP 401/403) — check COHERE_API_KEY"
            ) from exc
        raise


def embed_query(query: str) -> list[float]:
    settings = get_settings()
    client = get_cohere()
    try:
        res = client.embed(
            texts=[query],
            model=settings.embedding_model,
            input_type="search_query",
            embedding_types=["float"],
        )
        return res.embeddings.float_[0]
    except Exception as exc:
        if is_auth_error(exc):
            raise ProviderAuthError(
                "Cohere API authentication failed (HTTP 401/403) — check COHERE_API_KEY"
            ) from exc
        raise


async def embed_query_async(query: str) -> list[float]:
    """Non-blocking variant of embed_query for async request handlers."""
    settings = get_settings()
    client = get_cohere_async()
    try:
        res = await client.embed(
            texts=[query],
            model=settings.embedding_model,
            input_type="search_query",
            embedding_types=["float"],
        )
        return res.embeddings.float_[0]
    except Exception as exc:
        if is_auth_error(exc):
            raise ProviderAuthError(
                "Cohere API authentication failed (HTTP 401/403) — check COHERE_API_KEY"
            ) from exc
        raise
