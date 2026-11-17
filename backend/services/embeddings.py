import cohere
from config import get_settings

_client: cohere.ClientV2 | None = None
_async_client: cohere.AsyncClientV2 | None = None


def get_cohere() -> cohere.ClientV2:
    global _client
    if _client is None:
        settings = get_settings()
        _client = cohere.ClientV2(api_key=settings.cohere_api_key)
    return _client


def get_cohere_async() -> cohere.AsyncClientV2:
    """Async Cohere client — use in async request paths so the sync SDK never
    blocks the event loop during an HTTP round-trip."""
    global _async_client
    if _async_client is None:
        settings = get_settings()
        _async_client = cohere.AsyncClientV2(api_key=settings.cohere_api_key)
    return _async_client


def embed(texts: list[str]) -> list[list[float]]:
    settings = get_settings()
    client = get_cohere()
    res = client.embed(
        texts=texts,
        model=settings.embedding_model,
        input_type="search_document",
        embedding_types=["float"],
    )
    return res.embeddings.float_


def embed_query(query: str) -> list[float]:
    settings = get_settings()
    client = get_cohere()
    res = client.embed(
        texts=[query],
        model=settings.embedding_model,
        input_type="search_query",
        embedding_types=["float"],
    )
    return res.embeddings.float_[0]


async def embed_query_async(query: str) -> list[float]:
    """Non-blocking variant of embed_query for async request handlers."""
    settings = get_settings()
    client = get_cohere_async()
    res = await client.embed(
        texts=[query],
        model=settings.embedding_model,
        input_type="search_query",
        embedding_types=["float"],
    )
    return res.embeddings.float_[0]
