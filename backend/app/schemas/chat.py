from typing import Literal

from pydantic import BaseModel, Field


class ChatMessageSchema(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1)


class ChatRequest(BaseModel):
    messages: list[ChatMessageSchema] = Field(min_length=1)
    system_prompt: str | None = Field(
        default=None, description="Overrides the default assistant prompt."
    )


class ChatResponse(BaseModel):
    message: ChatMessageSchema
    model: str
    input_tokens: int
    output_tokens: int
