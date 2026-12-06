"""The interface every AI provider implements."""

from abc import ABC, abstractmethod
from collections.abc import AsyncIterator

from app.ai.types import CompletionRequest, CompletionResult


class AIProvider(ABC):
    """Implement this to add a new model vendor; register it in `factory.py`."""

    name: str

    @abstractmethod
    async def complete(self, request: CompletionRequest) -> CompletionResult:
        """Return the full response once generation finishes."""

    @abstractmethod
    def stream(self, request: CompletionRequest) -> AsyncIterator[str]:
        """Yield response text incrementally as it is generated."""
