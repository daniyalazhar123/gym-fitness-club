"""CLI wrapper to ingest backend/data/gym_content.md into Neon pgvector."""
import asyncio
import logging
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))

from database import get_pool  # noqa: E402
from routers.ingest import DEFAULT_MARKDOWN_PATH, ingest_markdown_file, load_markdown_chunks  # noqa: E402

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)


async def ingest() -> int:
    reset = "--no-reset" not in sys.argv
    count = await ingest_markdown_file(DEFAULT_MARKDOWN_PATH, tenant_slug="default", reset=reset)
    pool = await get_pool()
    await pool.close()
    print(f"Ingested {len(load_markdown_chunks(DEFAULT_MARKDOWN_PATH))} chunks (total rows={count}).")
    return count


if __name__ == "__main__":
    asyncio.run(ingest())
