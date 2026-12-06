"""Catalog of available workflows. Register new workflows in `WORKFLOWS`."""

from app.ai.prompts import load_prompt
from app.automation.models import PromptStep, TransformStep, Workflow
from app.core.exceptions import NotFoundError


def _normalize_whitespace(context: dict[str, str]) -> str:
    return " ".join(context["input"].split())


def _combine_report(context: dict[str, str]) -> str:
    return f"## Summary\n{context['summarize']}\n\n## Action items\n{context['extract_actions']}"


MEETING_NOTES_DIGEST = Workflow(
    id="meeting-notes-digest",
    name="Meeting notes digest",
    description="Cleans raw meeting notes, summarizes them and extracts action items.",
    steps=[
        TransformStep(id="clean_input", function=_normalize_whitespace),
        PromptStep(
            id="summarize",
            system_prompt=load_prompt("summarizer", length="3-5"),
            user_template="{clean_input}",
        ),
        PromptStep(
            id="extract_actions",
            system_prompt=load_prompt("action_item_extractor"),
            user_template="{clean_input}",
        ),
        TransformStep(id="report", function=_combine_report),
    ],
)

WORKFLOWS: dict[str, Workflow] = {workflow.id: workflow for workflow in [MEETING_NOTES_DIGEST]}


def get_workflow(workflow_id: str) -> Workflow:
    try:
        return WORKFLOWS[workflow_id]
    except KeyError as exc:
        raise NotFoundError(f"Workflow '{workflow_id}' not found.") from exc


def list_workflows() -> list[Workflow]:
    return list(WORKFLOWS.values())
