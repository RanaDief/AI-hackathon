from pydantic import BaseModel, Field


class WorkflowStepSummary(BaseModel):
    id: str
    type: str


class WorkflowSummary(BaseModel):
    id: str
    name: str
    description: str
    steps: list[WorkflowStepSummary]


class WorkflowRunRequest(BaseModel):
    input: str = Field(min_length=1)


class StepResultSchema(BaseModel):
    step_id: str
    output: str


class WorkflowRunResponse(BaseModel):
    workflow_id: str
    output: str
    steps: list[StepResultSchema]
