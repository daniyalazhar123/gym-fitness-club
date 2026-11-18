"""
Unit tests for API key verification on protected FastAPI endpoints.
Run: backend\\venv\\Scripts\\python.exe -m unittest discover backend/tests
Covers the actual security behavior: reject missing keys, reject invalid
keys in constant time, and fail closed (503) when no key is configured.
"""
import os
import sys
import unittest
from unittest.mock import patch

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

os.environ.setdefault("COHERE_API_KEY", "stub-cohere-key")
os.environ.setdefault("GROQ_API_KEY", "stub-groq-key")

from fastapi import HTTPException  # noqa: E402
import security  # noqa: E402
from security import verify_api_key  # noqa: E402

TEST_KEY = "unittest-shared-key-1234"


class _ConfiguredSettings:
    api_key = TEST_KEY


class _UnconfiguredSettings:
    api_key = ""


class TestVerifyApiKey(unittest.IsolatedAsyncioTestCase):
    async def test_missing_header_rejected(self):
        with patch.object(security, "get_settings", return_value=_ConfiguredSettings()):
            with self.assertRaises(HTTPException) as ctx:
                await verify_api_key(None)
            self.assertEqual(ctx.exception.status_code, 403)

    async def test_invalid_key_rejected(self):
        with patch.object(security, "get_settings", return_value=_ConfiguredSettings()):
            with self.assertRaises(HTTPException) as ctx:
                await verify_api_key("wrong-key")
            self.assertEqual(ctx.exception.status_code, 403)

    async def test_valid_key_accepted(self):
        with patch.object(security, "get_settings", return_value=_ConfiguredSettings()):
            result = await verify_api_key(TEST_KEY)
        self.assertEqual(result, TEST_KEY)

    async def test_empty_configured_key_fails_closed(self):
        with patch.object(security, "get_settings", return_value=_UnconfiguredSettings()):
            with self.assertRaises(HTTPException) as ctx:
                await verify_api_key("anything")
            self.assertEqual(ctx.exception.status_code, 503)


if __name__ == "__main__":
    unittest.main()
