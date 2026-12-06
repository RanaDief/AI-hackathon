"""Executes workflows step by step against an AI provider."""

from app.ai.providers.base import AIProvider
from app.ai.types import ChatMessage, CompletionRequest
from app.automation.models import PromptStep, StepResult, TransformStep, Workflow, WorkflowRun
from app.core.logging import get_logger

logger = get_logger(__name__)


class WorkflowEngine:
    def __init__(self, provider: AIProvider) -> None:
        self.provider = provider

    async def run(self, workflow: Workflow, input_text: str) -> WorkflowRun:
        run = WorkflowRun(workflow_id=workflow.id, input=input_text)
        context: dict[str, str] = {"input": input_text}

        for step in workflow.steps:
            logger.info("workflow=%s step=%s started", workflow.id, step.id)
            output = await self._run_step(step, context)
            context[step.id] = output
            run.steps.append(StepResult(step_id=step.id, output=output))

        return run

    async def _run_step(self, step: PromptStep | TransformStep, context: dict[str, str]) -> str:
        if isinstance(step, TransformStep):
            return step.function(context)

        request = CompletionRequest(
            system_prompt=step.system_prompt,
            messages=[ChatMessage(role="user", content=step.user_template.format(**context))],
        )
        result = await self.provider.complete(request)
        return result.text
