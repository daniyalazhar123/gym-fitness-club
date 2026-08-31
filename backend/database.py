import asyncpg
import logging
from pgvector.asyncpg import register_vector
from config import get_settings

logger = logging.getLogger(__name__)

_pool: asyncpg.Pool | None = None


async def get_pool() -> asyncpg.Pool:
    global _pool
    if _pool is None:
        settings = get_settings()
        _pool = await asyncpg.create_pool(
            settings.database_url,
            min_size=2,
            max_size=10,
            command_timeout=30,
        )
        async with _pool.acquire() as conn:
            await register_vector(conn)
    return _pool


async def init_db():
    pool = await get_pool()
    async with pool.acquire() as conn:
        await conn.execute("CREATE EXTENSION IF NOT EXISTS vector")
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS documents (
                id SERIAL PRIMARY KEY,
                content TEXT NOT NULL,
                metadata JSONB DEFAULT '{}',
                embedding vector(1024),
                tenant_slug TEXT NOT NULL DEFAULT 'default',
                created_at TIMESTAMPTZ DEFAULT NOW()
            )
        """)
        # Index for tenant-scoped vector search
        await conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_documents_tenant_embedding
            ON documents USING ivfflat (embedding vector_cosine_ops)
            WITH (lists = 10)
        """)
        await conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_documents_tenant_slug
            ON documents (tenant_slug)
        """)
        logger.info("Database tables and indexes created/verified")


async def insert_document(
    content: str,
    metadata: dict,
    embedding: list[float],
    tenant_slug: str = "default",
):
    """Insert a document with mandatory tenant scoping."""
    import json
    pool = await get_pool()
    async with pool.acquire() as conn:
        # SECURITY: Parameterized query — no string interpolation
        await conn.execute(
            "INSERT INTO documents (content, metadata, embedding, tenant_slug) "
            "VALUES ($1, $2::jsonb, $3, $4)",
            content[:5000],  # Cap content length
            json.dumps(metadata),
            str(embedding),
            tenant_slug[:100],  # Cap tenant slug
        )


async def search_documents(
    embedding: list[float],
    top_k: int = 5,
    tenant_slug: str | None = None,
) -> list[dict]:
    """
    Search documents with TENANT ISOLATION.
    
    SECURITY: Always filter by tenant_slug to prevent cross-tenant data leakage.
    If tenant_slug is None, returns nothing (never returns all data).
    """
    pool = await get_pool()

    # SECURITY: Enforce tenant filtering — never return unscoped results
    if not tenant_slug:
        logger.warning("search_documents called without tenant_slug — returning empty")
        return []

    async with pool.acquire() as conn:
        # SECURITY: Parameterized query with strict tenant filter
        rows = await conn.fetch(
            """
            SELECT content, metadata, 1 - (embedding <=> $1::vector) AS similarity
            FROM documents
            WHERE tenant_slug = $2
            ORDER BY embedding <=> $1::vector
            LIMIT $3
            """,
            str(embedding),
            tenant_slug,
            min(top_k, 20),  # Cap top_k to prevent abuse
        )
        return [
            {
                "content": r["content"],
                "metadata": r["metadata"],
                "similarity": r["similarity"],
            }
            for r in rows
        ]


async def get_tenant_stats(tenant_slug: str) -> dict:
    """Get document count for a tenant — useful for monitoring."""
    pool = await get_pool()
    async with pool.acquire() as conn:
        row = await conn.fetchrow(
            "SELECT COUNT(*) as count FROM documents WHERE tenant_slug = $1",
            tenant_slug,
        )
        return {"tenant_slug": tenant_slug, "document_count": row["count"] if row else 0}
