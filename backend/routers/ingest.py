import asyncio
import logging
import os
import re
import sys
from pathlib import Path
from fastapi import APIRouter, HTTPException, Depends, Request
from pydantic import BaseModel, Field

# Support running directly as `python backend/routers/ingest.py`
_BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(_BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(_BACKEND_DIR))

from database import get_pool, init_db, insert_document  # noqa: E402
from llm_check import ProviderAuthError  # noqa: E402
from security import sanitize_text_input, sanitize_metadata, verify_api_key, limiter  # noqa: E402
from services.embeddings import embed  # noqa: E402

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/ingest", tags=["ingest"])

DEFAULT_MARKDOWN_PATH = _BACKEND_DIR / "data" / "gym_content.md"
_HEADING_RE = re.compile(r"^##\s+(?:\[(?P<category>[a-z0-9_-]+)\]\s+)?(?P<title>.+)$", re.I)


class IngestItem(BaseModel):
    content: str = Field(max_length=10000)
    metadata: dict = Field(default_factory=dict)
    tenant_slug: str = Field(default="default", max_length=100)


class IngestBatch(BaseModel):
    items: list[IngestItem] = Field(max_length=100)


class IngestResponse(BaseModel):
    status: str
    count: int


def load_markdown_chunks(md_path: Path = DEFAULT_MARKDOWN_PATH) -> list[dict]:
    """Parse backend/data/gym_content.md into structured RAG knowledge chunks."""
    if not md_path.exists():
        raise FileNotFoundError(f"Knowledge base markdown file not found: {md_path}")

    raw_text = md_path.read_text(encoding="utf-8").strip()
    if not raw_text:
        raise ValueError(f"Knowledge base markdown file is empty: {md_path}")

    chunks: list[dict] = []
    current_title = "AURA FITNESS Overview"
    current_category = "general"
    buffer: list[str] = []

    def flush_section() -> None:
        body = "\n".join(buffer).strip()
        if not body:
            return
        clean_content = sanitize_text_input(f"{current_title}\n{body}", max_length=5000)
        if clean_content:
            chunks.append(
                {
                    "content": clean_content,
                    "metadata": sanitize_metadata(
                        {
                            "category": current_category,
                            "title": current_title,
                            "source": md_path.name,
                        }
                    ),
                }
            )

    for line in raw_text.splitlines():
        if line.startswith("# ") and not line.startswith("## "):
            continue
        heading_match = _HEADING_RE.match(line.strip())
        if heading_match:
            flush_section()
            buffer = []
            current_category = (heading_match.group("category") or "general").lower()
            current_title = heading_match.group("title").strip()
        else:
            buffer.append(line)

    flush_section()
    if not chunks:
        raise ValueError(f"No valid knowledge sections parsed from {md_path}")
    return chunks


async def ingest_markdown_file(
    md_path: Path = DEFAULT_MARKDOWN_PATH,
    tenant_slug: str = "default",
    reset: bool = True,
) -> int:
    """Ingest backend/data/gym_content.md into Neon pgvector documents table."""
    chunks = load_markdown_chunks(md_path)
    await init_db()

    texts = [chunk["content"] for chunk in chunks]
    logger.info("Computing Cohere embeddings for %d chunks from %s...", len(texts), md_path.name)
    embeddings = await asyncio.to_thread(embed, texts)
    if len(embeddings) != len(chunks):
        raise RuntimeError(
            f"Embedding count mismatch: expected {len(chunks)}, got {len(embeddings)}"
        )

    pool = await get_pool()
    if reset:
        async with pool.acquire() as conn:
            await conn.execute("DELETE FROM documents WHERE tenant_slug = $1", tenant_slug)

    for chunk, emb in zip(chunks, embeddings):
        await insert_document(
            chunk["content"],
            chunk["metadata"],
            list(emb),
            tenant_slug=tenant_slug,
        )

    async with pool.acquire() as conn:
        total_rows = await conn.fetchval(
            "SELECT COUNT(*) FROM documents WHERE tenant_slug = $1",
            tenant_slug,
        )

    if not total_rows or int(total_rows) <= 0:
        raise RuntimeError("Ingestion verification failed: documents count is 0")

    logger.info("Ingested %d chunks into documents (verified total=%d)", len(chunks), total_rows)
    return int(total_rows)


@router.post("/documents", response_model=IngestResponse)
@limiter.limit("10/minute")
async def ingest_documents(
    request: Request,
    payload: IngestBatch,
    _key: str = Depends(verify_api_key),
):
    if not payload.items:
        raise HTTPException(status_code=400, detail="Ingest batch cannot be empty")

    try:
        for item in payload.items:
            item.content = sanitize_text_input(item.content, max_length=10000)
            item.tenant_slug = sanitize_text_input(item.tenant_slug, max_length=100)
            item.metadata = sanitize_metadata(item.metadata)

        texts = [item.content for item in payload.items]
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
    except ProviderAuthError as auth_err:
        logger.error("Ingest authentication failed (401/403): %s", auth_err)
        raise HTTPException(
            status_code=503,
            detail="Embedding provider authentication failed — check COHERE_API_KEY",
        )
    except HTTPException:
        raise
    except Exception as err:
        logger.error("Ingest error: %s", err, exc_info=True)
        raise HTTPException(status_code=500, detail="Internal server error")


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")

    async def _cli_main() -> None:
        reset = "--no-reset" not in sys.argv
        count = await ingest_markdown_file(DEFAULT_MARKDOWN_PATH, tenant_slug="default", reset=reset)
        pool = await get_pool()
        await pool.close()
        print(f"INGEST_SUCCESS: documents_count={count}")

    asyncio.run(_cli_main())
