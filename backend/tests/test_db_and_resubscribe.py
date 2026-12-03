"""
TDD tests for Prompt 3 (Database pgvector pool codec, HNSW index, and Stripe re-subscription).
"""
import asyncio
import os
import sys
import time
import unittest
import uuid
from unittest.mock import AsyncMock, MagicMock, patch

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from dotenv import load_dotenv  # noqa: E402

load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))
os.environ.setdefault("COHERE_API_KEY", "stub-cohere-key")
os.environ.setdefault("GROQ_API_KEY", "stub-groq-key")

import database  # noqa: E402
from pgvector.asyncpg import register_vector  # noqa: E402
from main import (  # noqa: E402
    upsert_membership_from_subscription,
    handle_subscription_deleted,
)


class TestPgvectorPoolAndIndex(unittest.IsolatedAsyncioTestCase):
    async def test_get_pool_passes_init_register_vector(self):
        fake_pool = MagicMock()
        database._pool = None
        try:
            with patch("database.asyncpg.create_pool", new=AsyncMock(return_value=fake_pool)) as mock_create:
                pool = await database.get_pool()
                self.assertIs(pool, fake_pool)
                mock_create.assert_awaited_once()
                _, kwargs = mock_create.call_args
                self.assertIs(
                    kwargs.get("init"),
                    register_vector,
                    "create_pool must pass init=register_vector so EVERY pooled connection knows vector",
                )
                # Must NOT acquire a single one-off connection in get_pool
                fake_pool.acquire.assert_not_called()
        finally:
            database._pool = None

    async def test_init_db_creates_hnsw_index_not_ivfflat(self):
        executed_sql: list[str] = []
        fake_conn = MagicMock()

        async def record_exec(sql_text, *_args):
            executed_sql.append(sql_text)

        fake_conn.execute = AsyncMock(side_effect=record_exec)
        acquire_cm = MagicMock()
        acquire_cm.__aenter__ = AsyncMock(return_value=fake_conn)
        acquire_cm.__aexit__ = AsyncMock(return_value=False)
        fake_pool = MagicMock()
        fake_pool.acquire.return_value = acquire_cm

        with patch("database.get_pool", new=AsyncMock(return_value=fake_pool)):
            await database.init_db()

        joined = "\n".join(executed_sql).lower()
        self.assertNotIn("using ivfflat", joined, "Must not create ivfflat index on empty table")
        self.assertIn("using hnsw", joined, "Must use hnsw vector index")


class TestLiveResubscriptionFlow(unittest.IsolatedAsyncioTestCase):
    async def test_cancel_and_resubscribe_updates_existing_user_without_crash(self):
        import asyncpg

        db_url = os.environ.get("DATABASE_URL", "")
        self.assertTrue(db_url.startswith("postgres"), "Live DATABASE_URL required")

        conn = await asyncpg.connect(db_url, timeout=15)
        test_user_id = f"tdd_user_{uuid.uuid4().hex[:12]}"
        sub_1 = f"sub_tdd_first_{uuid.uuid4().hex[:10]}"
        sub_2 = f"sub_tdd_second_{uuid.uuid4().hex[:10]}"
        now_ts = int(time.time())

        try:
            # 1. Initial subscription activation
            await upsert_membership_from_subscription(
                conn,
                subscription_id=sub_1,
                customer_id="cus_tdd_1",
                email="tdd.member@example.com",
                user_id=test_user_id,
                plan="essential",
                billing_cycle="monthly",
                subscription={
                    "id": sub_1,
                    "status": "active",
                    "current_period_start": now_ts,
                    "current_period_end": now_ts + 30 * 86400,
                    "items": {"data": [{"price": {"unit_amount": 7900, "recurring": {"interval": "month"}}}]},
                },
            )

            row1 = await conn.fetchrow("SELECT status, stripe_subscription_id, plan FROM memberships WHERE user_id = $1", test_user_id)
            self.assertIsNotNone(row1)
            self.assertEqual(row1["status"], "active")
            self.assertEqual(row1["stripe_subscription_id"], sub_1)

            # 2. Cancel subscription
            await handle_subscription_deleted(conn, {"id": sub_1})
            row_cancelled = await conn.fetchrow("SELECT status FROM memberships WHERE user_id = $1", test_user_id)
            self.assertEqual(row_cancelled["status"], "cancelled")

            # 3. Re-subscribe with a brand-new Stripe subscription ID for the SAME user_id
            await upsert_membership_from_subscription(
                conn,
                subscription_id=sub_2,
                customer_id="cus_tdd_1",
                email="tdd.member@example.com",
                user_id=test_user_id,
                plan="performance",
                billing_cycle="monthly",
                subscription={
                    "id": sub_2,
                    "status": "active",
                    "current_period_start": now_ts,
                    "current_period_end": now_ts + 30 * 86400,
                    "items": {"data": [{"price": {"unit_amount": 14900, "recurring": {"interval": "month"}}}]},
                },
            )

            row_resub = await conn.fetchrow(
                "SELECT status, stripe_subscription_id, plan, price_cents FROM memberships WHERE user_id = $1",
                test_user_id,
            )
            self.assertIsNotNone(row_resub)
            self.assertEqual(row_resub["status"], "active")
            self.assertEqual(row_resub["stripe_subscription_id"], sub_2)
            self.assertEqual(row_resub["plan"], "performance")
            self.assertEqual(row_resub["price_cents"], 14900)
        finally:
            await conn.execute("DELETE FROM memberships WHERE user_id = $1", test_user_id)
            await conn.close()


if __name__ == "__main__":
    unittest.main()
