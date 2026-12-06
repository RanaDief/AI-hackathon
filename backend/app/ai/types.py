"""Provider-agnostic request/response types used across the AI layer."""

from dataclasses import dataclass, field
from typing import Literal

Role = Literal["user", "assistant"]


@dataclass(frozen=True)
class ChatMessage:
    role: Role
    content: str


@dataclass(frozen=True)
class CompletionRequest:
    messages: list[ChatMessage]
    system_prompt: str | None = None
    max_tokens: int | None = None


@dataclass(frozen=True)
class TokenUsage:
    input_tokens: int = 0
    output_tokens: int = 0


@dataclass(frozen=True)
class CompletionResult:
    text: str
    model: str
    stop_reason: str | None = None
    usage: TokenUsage = field(default_factory=TokenUsage)
