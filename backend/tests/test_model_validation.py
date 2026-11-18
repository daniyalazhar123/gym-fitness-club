"""
Unit tests for startup LLM model validation (backend/llm_check.py).
Run: backend\\venv\\Scripts\\python.exe -m unittest discover backend/tests
Uses an injected catalog fetcher — no network access.
"""
import asyncio
import os
import sys
import unittest
from unittest.mock import patch

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

os.environ.setdefault("COHERE_API_KEY", "stub-cohere-key")
os.environ.setdefault("GROQ_API_KEY", "stub-groq-key")

from config import get_settings  # noqa: E402
from llm_check import validate_llm_model  # noqa: E402


class TestValidateLlmModel(unittest.TestCase):
    def setUp(self):
        get_settings.cache_clear()
        self.addCleanup(get_settings.cache_clear)

    def test_passes_when_model_available(self):
        with patch.dict(os.environ, {"LLM_MODEL": "good-model"}):
            async def run():
                async def fetch():
                    return {"good-model", "other-model"}

                await validate_llm_model(fetch_models=fetch)

            asyncio.run(run())

    def test_raises_when_model_unavailable(self):
        with patch.dict(os.environ, {"LLM_MODEL": "missing-model"}):
            async def run():
                async def fetch():
                    return {"good-model"}

                with self.assertRaises(RuntimeError):
                    await validate_llm_model(fetch_models=fetch)

            asyncio.run(run())

    def test_warns_and_passes_when_catalog_unreachable(self):
        async def run():
            async def fetch():
                raise ConnectionError("network down")

            await validate_llm_model(fetch_models=fetch)

        asyncio.run(run())


if __name__ == "__main__":
    unittest.main()
