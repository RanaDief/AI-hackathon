"""Workflow definitions: an ordered list of steps whose outputs feed the next step."""

from collections.abc import Callable
from dataclasses import dataclass, field

# A transform receives the workflow context (input + previous step outputs) and returns text.
TransformFn = Callable[[dict[str, str]], str]


@dataclass(frozen=True)
class PromptStep:
    """Calls the AI provider. `user_template` may reference `{input}` or any earlier step id."""

    id: str
    system_prompt: str
    user_template: str = "{input}"


@dataclass(frozen=True)
class TransformStep:
    """Runs plain Python, e.g. to clean input, call an external API or format output."""

    id: str
    function: TransformFn


WorkflowStep = PromptStep | TransformStep


@dataclass(frozen=True)
class Workflow:
    id: str
    name: str
    description: str
    steps: list[WorkflowStep] = field(default_factory=list)


@dataclass
class StepResult:
    step_id: str
    output: str


@dataclass
class WorkflowRun:
    workflow_id: str
    input: str
    steps: list[StepResult] = field(default_factory=list)

    @property
    def output(self) -> str:
        return self.steps[-1].output if self.steps else ""
