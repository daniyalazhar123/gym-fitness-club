import cohere
from config import get_settings

_client: cohere.ClientV2 | None = None


def get_cohere() -> cohere.ClientV2:
    global _client
    if _client is None:
        settings = get_settings()
        _client = cohere.ClientV2(api_key=settings.cohere_api_key)
    return _client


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
