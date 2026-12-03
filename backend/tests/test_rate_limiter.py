"""
Unit tests verifying the shared FastAPI rate limiter and proxy-aware IP extraction.
"""
import os
import sys
import unittest
from types import SimpleNamespace

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

os.environ.setdefault("DATABASE_URL", "postgresql://stub:stub@localhost:5432/stub")
os.environ.setdefault("COHERE_API_KEY", "stub-cohere-key")
os.environ.setdefault("GROQ_API_KEY", "stub-groq-key")

from security import limiter as shared_limiter, get_client_ip  # noqa: E402
import main  # noqa: E402
from routers import chat, ingest  # noqa: E402


class TestSharedLimiter(unittest.TestCase):
    def test_single_limiter_shared_across_app_and_routers(self):
        self.assertIs(main.app.state.limiter, shared_limiter)
        self.assertIs(chat.limiter, shared_limiter)
        self.assertIs(ingest.limiter, shared_limiter)

    def test_get_client_ip_uses_rightmost_x_forwarded_for(self):
        req = SimpleNamespace(
            headers={"X-Forwarded-For": "203.0.113.5, 198.51.100.42"},
            client=SimpleNamespace(host="127.0.0.1"),
        )
        self.assertEqual(get_client_ip(req), "198.51.100.42")

    def test_get_client_ip_falls_back_to_x_real_ip_then_remote_addr(self):
        req_real = SimpleNamespace(
            headers={"X-Real-IP": "192.0.2.99"},
            client=SimpleNamespace(host="127.0.0.1"),
        )
        self.assertEqual(get_client_ip(req_real), "192.0.2.99")

        req_direct = SimpleNamespace(
            headers={},
            client=SimpleNamespace(host="10.0.0.8"),
        )
        self.assertEqual(get_client_ip(req_direct), "10.0.0.8")


if __name__ == "__main__":
    unittest.main()
