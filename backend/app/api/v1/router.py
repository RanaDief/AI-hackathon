"""Aggregates every v1 route module. Register new routers here."""

from fastapi import APIRouter

from app.api.v1.routes import chat, health, workflows

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(chat.router)
api_router.include_router(workflows.router)
