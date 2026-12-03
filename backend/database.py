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
            init=register_vector,
        )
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
        # Upgrade any pre-existing non-HNSW vector index so empty/small tables
        # use HNSW safely without requiring pre-populated centroids.
        await conn.execute("""
            DO $$
            BEGIN
                IF EXISTS (
                    SELECT 1 FROM pg_indexes
                    WHERE schemaname = 'public'
                      AND indexname = 'idx_documents_tenant_embedding'
                      AND indexdef NOT ILIKE '%hnsw%'
                ) THEN
                    DROP INDEX public.idx_documents_tenant_embedding;
                END IF;
            END $$;
        """)
        await conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_documents_tenant_embedding
            ON documents USING hnsw (embedding vector_cosine_ops)
        """)
        await conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_documents_tenant_slug
            ON documents (tenant_slug)
        """)

        # ─── Memberships table (Stripe-backed) ───
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS memberships (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                user_id TEXT UNIQUE,
                email TEXT,
                stripe_customer_id TEXT,
                stripe_subscription_id TEXT,
                plan TEXT NOT NULL CHECK (plan IN ('essential', 'performance', 'elite')),
                status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'expired', 'cancelled', 'past_due', 'unpaid')),
                billing_cycle TEXT NOT NULL DEFAULT 'monthly' CHECK (billing_cycle IN ('monthly', 'annual')),
                current_period_end TIMESTAMPTZ,
                price_cents INTEGER NOT NULL,
                start_date DATE NOT NULL,
                end_date DATE,
                next_billing_date DATE,
                payment_method TEXT,
                payment_last_four TEXT,
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            )
        """)
        await conn.execute("CREATE INDEX IF NOT EXISTS memberships_user_id_idx ON memberships (user_id)")
        await conn.execute("CREATE INDEX IF NOT EXISTS memberships_email_idx ON memberships (email)")
        await conn.execute("CREATE INDEX IF NOT EXISTS memberships_status_idx ON memberships (status)")
        await conn.execute("CREATE UNIQUE INDEX IF NOT EXISTS memberships_stripe_sub_id_idx ON memberships (stripe_subscription_id)")

        # ─── Stripe webhook idempotency (at-least-once delivery) ───
        # Stripe retries on 5xx; this table guarantees each event id is
        # processed exactly once even across concurrent deliveries.
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS stripe_webhook_events (
                event_id TEXT PRIMARY KEY,
                event_type TEXT NOT NULL,
                received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                processed_at TIMESTAMPTZ
            )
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
    # SECURITY: Ensure embedding is a plain list (cohere returns numpy arrays)
    emb_list: list[float] = list(embedding)
    async with pool.acquire() as conn:
        # SECURITY: Parameterized query — no string interpolation
        await conn.execute(
            "INSERT INTO documents (content, metadata, embedding, tenant_slug) "
            "VALUES ($1, $2::jsonb, $3, $4)",
            content[:5000],  # Cap content length
            json.dumps(metadata),
            emb_list,       # pass as list, not str()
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

    # SECURITY: Ensure embedding is a plain list (cohere returns numpy arrays)
    emb_list: list[float] = list(embedding)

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
            emb_list,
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
