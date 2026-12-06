"""Builds the configured provider. Use `get_ai_provider` as a FastAPI dependency."""

from functools import lru_cache

from app.ai.errors import AIConfigurationError
from app.ai.providers.anthropic_provider import AnthropicProvider
from app.ai.providers.base import AIProvider
from app.ai.providers.mock_provider import MockProvider
from app.core.config import get_settings


@lru_cache
def get_ai_provider() -> AIProvider:
    settings = get_settings()

    if settings.ai_provider == "anthropic":
        # An empty ANTHROPIC_API_KEY means "use the SDK's default credential lookup".
        secret = settings.anthropic_api_key
        api_key = (secret.get_secret_value() or None) if secret else None
        return AnthropicProvider(
            model=settings.anthropic_model,
            max_tokens=settings.ai_max_tokens,
            effort=settings.ai_effort,
            api_key=api_key,
        )
    if settings.ai_provider == "mock":
        return MockProvider()

    raise AIConfigurationError(f"Unsupported AI provider '{settings.ai_provider}'.")
