from functools import lru_cache
from pathlib import Path
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_BACKEND_DIR = Path(__file__).resolve().parent
_ROOT_DIR = _BACKEND_DIR.parent


class Settings(BaseSettings):
    database_url: str
    cohere_api_key: str
    groq_api_key: str
    gemini_api_key: str = ""
    embedding_model: str = "embed-english-v3.0"
    llm_model: str = "openai/gpt-oss-120b"
    gemini_model: str = "gemini-2.5-flash"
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
        if not v or not v.strip():
            raise ValueError("DATABASE_URL is required")
        return v.strip()

    @field_validator("cohere_api_key")
    @classmethod
    def cohere_key_required(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("COHERE_API_KEY is required")
        return v.strip()

    @field_validator("groq_api_key")
    @classmethod
    def groq_key_required(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("GROQ_API_KEY is required")
        return v.strip()

    @field_validator("llm_model", mode="before")
    @classmethod
    def default_llm_model_when_blank(cls, v: str | None) -> str:
        if v is None or not str(v).strip():
            return "openai/gpt-oss-120b"
        return str(v).strip()

    @field_validator("embedding_model", mode="before")
    @classmethod
    def default_embedding_model_when_blank(cls, v: str | None) -> str:
        if v is None or not str(v).strip():
            return "embed-english-v3.0"
        return str(v).strip()

    @field_validator("gemini_model", mode="before")
    @classmethod
    def default_gemini_model_when_blank(cls, v: str | None) -> str:
        if v is None or not str(v).strip():
            return "gemini-2.5-flash"
        return str(v).strip()

    model_config = SettingsConfigDict(
        env_file=(str(_ROOT_DIR / ".env"), str(_BACKEND_DIR / ".env")),
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
