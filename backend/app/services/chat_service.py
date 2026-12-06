"""Chat use case: turns API payloads into provider requests."""

from collections.abc import AsyncIterator

from app.ai.prompts import load_prompt
from app.ai.providers.base import AIProvider
from app.ai.types import ChatMessage, CompletionRequest, CompletionResult
from app.schemas.chat import ChatRequest


class ChatService:
    def __init__(self, provider: AIProvider) -> None:
        self.provider = provider

    @staticmethod
    def _to_request(payload: ChatRequest) -> CompletionRequest:
        return CompletionRequest(
            system_prompt=payload.system_prompt or load_prompt("assistant"),
            messages=[ChatMessage(role=m.role, content=m.content) for m in payload.messages],
        )

    async def reply(self, payload: ChatRequest) -> CompletionResult:
        return await self.provider.complete(self._to_request(payload))

    def stream_reply(self, payload: ChatRequest) -> AsyncIterator[str]:
        return self.provider.stream(self._to_request(payload))
