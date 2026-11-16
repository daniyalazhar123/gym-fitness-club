import os
from pydantic_settings import BaseSettings
from pydantic import field_validator
from functools import lru_cache


class Settings(BaseSettings):
    database_url: str
    cohere_api_key: str = ""
    groq_api_key: str = ""
    embedding_model: str = "embed-english-v3.0"
    llm_model: str = "qwen/qwen3.8-27b"
    max_turns: int = 4
    top_k: int = 5
    api_key: str = ""

    # ─── Webhook Secrets (for signature verification) ───
    omnidim_webhook_secret: str = ""
    stripe_webhook_secret: str = ""
    stripe_secret_key: str = ""

    # ─── CORS ───
    frontend_url: str = "http://localhost:3000"
    cors_extra_origins: str = ""

    @field_validator("database_url")
    @classmethod
    def db_url_required(cls, v: str) -> str:
        if not v:
            raise ValueError("DATABASE_URL is required")
        return v

    model_config = {"env_file": ".env", "extra": "ignore"}


@lru_cache
def get_settings() -> Settings:
    return Settings()
