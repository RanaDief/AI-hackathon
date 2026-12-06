"""Claude provider built on the official Anthropic Python SDK."""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Any

import anthropic

from app.ai.errors import AIConfigurationError, AIProviderError, AIRateLimitError, AIRefusalError
from app.ai.providers.base import AIProvider
from app.ai.types import CompletionRequest, CompletionResult, TokenUsage
from app.core.logging import get_logger

logger = get_logger(__name__)

# Server-side refusal fallback: if the model declines on a policy classifier, the API
# re-runs the request on a suitable fallback model inside the same call.
FALLBACK_BETA = "server-side-fallback-2026-07-01"


class AnthropicProvider(AIProvider):
    name = "anthropic"

    def __init__(
        self,
        model: str,
        max_tokens: int,
        effort: str,
        api_key: str | None = None,
    ) -> None:
        self.model = model
        self.max_tokens = max_tokens
        self.effort = effort
        self._api_key = api_key
        self._client: anthropic.AsyncAnthropic | None = None

    @property
    def client(self) -> anthropic.AsyncAnthropic:
        # Created lazily so the app boots even when no credentials are configured.
        # Without an explicit key the SDK resolves ANTHROPIC_API_KEY or an `ant auth login` profile.
        if self._client is None:
            try:
                self._client = anthropic.AsyncAnthropic(api_key=self._api_key)
            except anthropic.AnthropicError as exc:
                raise AIConfigurationError(
                    "Claude credentials not found. Run `ant auth login` or set "
                    "ANTHROPIC_API_KEY in backend/.env."
                ) from exc
        return self._client

    def _build_params(self, request: CompletionRequest) -> dict[str, Any]:
        params: dict[str, Any] = {
            "model": self.model,
            "max_tokens": request.max_tokens or self.max_tokens,
            "messages": [{"role": m.role, "content": m.content} for m in request.messages],
            "thinking": {"type": "adaptive"},
            "output_config": {"effort": self.effort},
            "betas": [FALLBACK_BETA],
            "fallbacks": "default",
        }
        if request.system_prompt:
            params["system"] = request.system_prompt
        return params

    @asynccontextmanager
    async def _open_stream(self, request: CompletionRequest):
        try:
            async with self.client.beta.messages.stream(**self._build_params(request)) as stream:
                yield stream
        except anthropic.AuthenticationError as exc:
            raise AIConfigurationError("Claude rejected the credentials (401).") from exc
        except anthropic.PermissionDeniedError as exc:
            raise AIConfigurationError(f"Claude access denied: {exc.message}") from exc
        except anthropic.NotFoundError as exc:
            raise AIConfigurationError(f"Unknown model '{self.model}'.") from exc
        except anthropic.RateLimitError as exc:
            raise AIRateLimitError("Claude rate limit reached, retry shortly.") from exc
        except anthropic.APIStatusError as exc:
            logger.exception("Claude API error")
            raise AIProviderError(f"Claude API error ({exc.status_code}).") from exc
        except anthropic.APIConnectionError as exc:
            raise AIProviderError("Could not reach the Claude API.") from exc

    async def complete(self, request: CompletionRequest) -> CompletionResult:
        # Streaming under the hood avoids HTTP timeouts on long generations.
        async with self._open_stream(request) as stream:
            message = await stream.get_final_message()

        if message.stop_reason == "refusal":
            raise AIRefusalError("The model declined this request.")

        text = "".join(block.text for block in message.content if block.type == "text")
        return CompletionResult(
            text=text,
            model=message.model,
            stop_reason=message.stop_reason,
            usage=TokenUsage(
                input_tokens=message.usage.input_tokens,
                output_tokens=message.usage.output_tokens,
            ),
        )

    async def stream(self, request: CompletionRequest) -> AsyncIterator[str]:
        async with self._open_stream(request) as stream:
            async for text in stream.text_stream:
                yield text
            message = await stream.get_final_message()

        if message.stop_reason == "refusal":
            raise AIRefusalError("The model declined this request.")
