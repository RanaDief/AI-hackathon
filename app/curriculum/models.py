from pydantic import BaseModel, ConfigDict, Field, field_validator


class CurriculumMetadata(BaseModel):
    model_config = ConfigDict(extra="forbid")
    chunk_id: str = Field(min_length=1)
    grade: int = Field(ge=1, le=12)
    subject: str = Field(min_length=1)
    lesson: str = Field(min_length=1)
    lesson_id: str | None = None
    topic_id: str | None = None
    concept: str = Field(min_length=1)
    learning_objective: str = Field(min_length=1)
    textbook_title: str = Field(min_length=1)
    textbook_edition: str = Field(min_length=1)
    source_language: str | None = None
    page_number: int = Field(ge=1)
    printed_page_number: int | None = Field(default=None, ge=1)
    source_file: str = Field(min_length=1)
    review_status: str = Field(pattern="^(synthetic|unreviewed|reviewed)$")


class CurriculumChunk(CurriculumMetadata):
    text: str = Field(min_length=1)

    @field_validator("text")
    @classmethod
    def strip_text(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("Curriculum text cannot be blank")
        return value
