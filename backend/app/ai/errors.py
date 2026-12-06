"""Errors raised by AI providers, mapped to HTTP status codes by the API layer."""

from fastapi import status

from app.core.exceptions import AppError


class AIProviderError(AppError):
    status_code = status.HTTP_502_BAD_GATEWAY
    error_code = "ai_provider_error"


class AIConfigurationError(AIProviderError):
    status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    error_code = "ai_not_configured"


class AIRateLimitError(AIProviderError):
    status_code = status.HTTP_429_TOO_MANY_REQUESTS
    error_code = "ai_rate_limited"


class AIRefusalError(AIProviderError):
    status_code = status.HTTP_422_UNPROCESSABLE_CONTENT
    error_code = "ai_refusal"
