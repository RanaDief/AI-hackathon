"""Shared FastAPI dependencies."""

from typing import Annotated

from fastapi import Depends

from app.ai.providers import AIProvider, get_ai_provider
from app.automation.engine import WorkflowEngine
from app.services.chat_service import ChatService

AIProviderDep = Annotated[AIProvider, Depends(get_ai_provider)]


def get_chat_service(provider: AIProviderDep) -> ChatService:
    return ChatService(provider)


def get_workflow_engine(provider: AIProviderDep) -> WorkflowEngine:
    return WorkflowEngine(provider)


ChatServiceDep = Annotated[ChatService, Depends(get_chat_service)]
WorkflowEngineDep = Annotated[WorkflowEngine, Depends(get_workflow_engine)]
