from fastapi import APIRouter

from app.api.dependencies import WorkflowEngineDep
from app.automation.models import PromptStep
from app.automation.registry import get_workflow, list_workflows
from app.schemas.workflow import (
    StepResultSchema,
    WorkflowRunRequest,
    WorkflowRunResponse,
    WorkflowStepSummary,
    WorkflowSummary,
)

router = APIRouter(prefix="/workflows", tags=["workflows"])


@router.get("", response_model=list[WorkflowSummary], summary="List available workflows")
async def get_workflows() -> list[WorkflowSummary]:
    return [
        WorkflowSummary(
            id=workflow.id,
            name=workflow.name,
            description=workflow.description,
            steps=[
                WorkflowStepSummary(
                    id=step.id, type="prompt" if isinstance(step, PromptStep) else "transform"
                )
                for step in workflow.steps
            ],
        )
        for workflow in list_workflows()
    ]


@router.post(
    "/{workflow_id}/runs", response_model=WorkflowRunResponse, summary="Run a workflow on input"
)
async def create_workflow_run(
    workflow_id: str, payload: WorkflowRunRequest, engine: WorkflowEngineDep
) -> WorkflowRunResponse:
    run = await engine.run(get_workflow(workflow_id), payload.input)
    return WorkflowRunResponse(
        workflow_id=run.workflow_id,
        output=run.output,
        steps=[StepResultSchema(step_id=s.step_id, output=s.output) for s in run.steps],
    )
