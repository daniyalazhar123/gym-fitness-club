import asyncio
import logging
from fastapi import APIRouter, HTTPException, Depends, Request
from pydantic import BaseModel, Field
from slowapi import Limiter
from slowapi.util import get_remote_address
from services.embeddings import embed
from database import insert_document
from security import sanitize_text_input, sanitize_metadata, verify_api_key

logger = logging.getLogger(__name__)
limiter = Limiter(key_func=get_remote_address)

router = APIRouter(prefix="/api/v1/ingest", tags=["ingest"])


class IngestItem(BaseModel):
    content: str = Field(max_length=10000)
    metadata: dict = Field(default_factory=dict)
    tenant_slug: str = Field(default="default", max_length=100)


class IngestBatch(BaseModel):
    items: list[IngestItem] = Field(max_length=100)


class IngestResponse(BaseModel):
    status: str
    count: int


@router.post("/documents", response_model=IngestResponse)
@limiter.limit("10/minute")
async def ingest_documents(
    request: Request,
    payload: IngestBatch,
    _key: str = Depends(verify_api_key),
):
    try:
        for item in payload.items:
            # SECURITY: Sanitize all text inputs
            item.content = sanitize_text_input(item.content, max_length=10000)
            item.tenant_slug = sanitize_text_input(item.tenant_slug, max_length=100)
            item.metadata = sanitize_metadata(item.metadata)

        texts = [item.content for item in payload.items]
        # The Cohere SDK call is synchronous HTTP — run it in a worker thread
        # so the event loop is not blocked while embeddings are computed.
        embeddings = await asyncio.to_thread(embed, texts)

        for item, emb in zip(payload.items, embeddings):
            await insert_document(
                item.content,
                item.metadata,
                emb,
                tenant_slug=item.tenant_slug,
            )

        logger.info("Ingested %d documents for tenant", len(payload.items))
        return IngestResponse(status="success", count=len(payload.items))
    except Exception as err:
        logger.error("Ingest error: %s", err, exc_info=True)
        raise HTTPException(status_code=500, detail="Internal server error")
