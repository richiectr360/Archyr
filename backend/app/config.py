from __future__ import annotations

import os
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "Archyr API"
    cors_origins: str = "http://localhost:5173"

    database_url: str | None = None
    supabase_url: str | None = None
    supabase_service_role_key: str | None = None
    supabase_anon_key: str | None = None

    openai_api_key: str | None = None
    anthropic_api_key: str | None = None
    tavily_api_key: str | None = None

    embedding_model: str = "text-embedding-3-small"
    embedding_dimensions: int = 1536
    chat_model_primary: str = "gpt-4o-mini"
    chat_model_fallback: str = "gpt-4o-mini"

    archyr_stub_graph: bool = False
    archyr_require_auth: bool = False
    archyr_api_key: str | None = None

    # Optional LangGraph durable checkpoints (requires DATABASE_URL + langgraph-checkpoint-postgres)
    archyr_postgres_checkpoints: bool = False

    # Optional gateway / infra
    redis_url: str | None = None
    archyr_use_litellm: bool = False
    archyr_use_guardrails: bool = False

    langfuse_public_key: str | None = None
    langfuse_secret_key: str | None = None
    langfuse_host: str | None = None

    langchain_api_key: str | None = None
    langchain_project: str = "archyr"

    storage_bucket: str = "archyr-artifacts"


@lru_cache
def get_settings() -> Settings:
    return Settings()


def apply_langsmith_env(settings: Settings) -> None:
    """Set process env for LangSmith / LangChain tracing when configured."""

    if settings.langchain_api_key:
        os.environ["LANGCHAIN_API_KEY"] = settings.langchain_api_key
        os.environ["LANGCHAIN_TRACING_V2"] = "true"
        os.environ["LANGCHAIN_PROJECT"] = settings.langchain_project


def cors_origins_list(settings: Settings) -> list[str]:
    return [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
