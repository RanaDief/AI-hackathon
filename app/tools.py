"""JSON-schema-compatible input contracts for application-owned tools."""
from pydantic import BaseModel, ConfigDict, Field


class StrictInput(BaseModel):
    model_config = ConfigDict(extra="forbid")


class RetrieveCurriculumInput(StrictInput):
    grade: int = Field(ge=1, le=12)
    subject: str
    lesson: str | None = None
    concept: str = ""
    misconception: str = ""
    query: str
    top_k: int = Field(default=5, ge=1, le=20)


class CheckAnswerInput(StrictInput):
    response: str
    expected_answer: str


class DiagnoseMisconceptionInput(StrictInput):
    item_id: str
    response: str


class GenerateActivityInput(StrictInput):
    template: str
    misconception: str
    evidence_chunk_ids: list[str] = Field(min_length=1)


class VerifyContentInput(StrictInput):
    steps: list[str]
    cited_chunk_ids: list[str] = Field(min_length=1)


class UpdateStudentProfileInput(StrictInput):
    student_id: str
    concept: str
    score: float = Field(ge=0, le=1)


class RecordObservationInput(StrictInput):
    student_id: str
    item_id: str
    response: str
    correctness: bool
    misconception: str = "unknown"


class EscalateForReviewInput(StrictInput):
    student_id: str
    concept: str
    reason: str
    evidence_chunk_ids: list[str] = []
