"""Offline provider for local UI work and tests: no network, no credentials."""

import asyncio
from collections.abc import AsyncIterator

from app.ai.providers.base import AIProvider
from app.ai.types import CompletionRequest, CompletionResult, TokenUsage


class MockProvider(AIProvider):
    name = "mock"
    model = "mock-model"

    def __init__(self, stream_delay_seconds: float = 0.02) -> None:
        self.stream_delay_seconds = stream_delay_seconds

    def _respond(self, request: CompletionRequest) -> str:
        last_user_message = next(
            (m.content for m in reversed(request.messages) if m.role == "user"), ""
        )
        return f"[mock] You said: {last_user_message}"

    async def complete(self, request: CompletionRequest) -> CompletionResult:
        text = self._respond(request)
        return CompletionResult(
            text=text,
            model=self.model,
            stop_reason="end_turn",
            usage=TokenUsage(input_tokens=0, output_tokens=len(text.split())),
        )

    async def stream(self, request: CompletionRequest) -> AsyncIterator[str]:
        for word in self._respond(request).split(" "):
            await asyncio.sleep(self.stream_delay_seconds)
            yield word + " "
