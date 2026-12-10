"""Provider-neutral interface and deterministic offline implementation."""
from typing import Protocol, runtime_checkable
from pydantic import BaseModel


class ProviderError(RuntimeError):
    """A provider was unavailable or returned unusable data."""


class Diagnosis(BaseModel):
    misconception_label: str = "unknown"
    confidence: float = 0.0
    evidence: str = ""
    explanation: str = ""
    abstained: bool = True


@runtime_checkable
class LLMProvider(Protocol):
    name: str
    model_id: str

    def generate_explanation(self, *, concept: str, misconception: str, evidence: list[str], simplified: bool = False) -> str: ...
    def classify_open_response(self, *, question: str, response: str, misconception_labels: list[str]) -> Diagnosis: ...
    def generate_activity_parameters(self, *, template: str, context: dict) -> dict: ...


class MockLLMProvider:
    """Predictable fixtures for tests and local demos; not a generative model."""
    name = "mock"
    model_id = "deterministic-fixture-v1"

    def generate_explanation(self, *, concept: str, misconception: str, evidence: list[str], simplified: bool = False) -> str:
        if not evidence:
            raise ProviderError("Mock generation requires curriculum evidence.")
        if "fraction" in concept.lower() or "كسر" in concept:
            return "يمثل البسط الأجزاء المختارة. ويمثل المقام الأجزاء المتساوية كلها."
        return "لنستكشف الفكرة خطوةً خطوةً معًا."

    def classify_open_response(self, *, question: str, response: str, misconception_labels: list[str]) -> Diagnosis:
        return Diagnosis()

    def generate_activity_parameters(self, *, template: str, context: dict) -> dict:
        return {"template": template, "context": context, "generated_by": self.name}
