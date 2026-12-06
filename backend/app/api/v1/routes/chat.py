import json
from collections.abc import AsyncIterator

from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from app.api.dependencies import ChatServiceDep
from app.core.exceptions import AppError
from app.core.logging import get_logger
from app.schemas.chat import ChatMessageSchema, ChatRequest, ChatResponse

router = APIRouter(prefix="/chat", tags=["chat"])
logger = get_logger(__name__)


@router.post("", response_model=ChatResponse, summary="Get a complete assistant reply")
async def create_chat_completion(payload: ChatRequest, service: ChatServiceDep) -> ChatResponse:
    result = await service.reply(payload)
    return ChatResponse(
        message=ChatMessageSchema(role="assistant", content=result.text),
        model=result.model,
        input_tokens=result.usage.input_tokens,
        output_tokens=result.usage.output_tokens,
    )


def _sse_event(payload: dict[str, str]) -> str:
    return f"data: {json.dumps(payload)}\n\n"


@router.post(
    "/stream",
    summary="Stream an assistant reply as Server-Sent Events",
    response_description='Events: {"type":"delta","text":...}, {"type":"done"}, {"type":"error"}',
)
async def stream_chat_completion(
    payload: ChatRequest, service: ChatServiceDep
) -> StreamingResponse:
    async def event_generator() -> AsyncIterator[str]:
        try:
            async for chunk in service.stream_reply(payload):
                yield _sse_event({"type": "delta", "text": chunk})
            yield _sse_event({"type": "done"})
        except AppError as exc:
            # Headers are already sent, so errors travel inside the stream.
            yield _sse_event({"type": "error", "code": exc.error_code, "message": exc.message})
        except Exception:
            logger.exception("Unexpected error while streaming chat")
            yield _sse_event(
                {"type": "error", "code": "internal_error", "message": "Stream failed."}
            )

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
