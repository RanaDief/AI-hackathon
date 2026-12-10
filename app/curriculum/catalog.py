"""Lesson discovery and explicit review/serving boundaries for curriculum data."""
from pathlib import Path

from app.curriculum.models import CurriculumChunk


def load_chunks(path: str | Path) -> list[CurriculumChunk]:
    path = Path(path)
    if not path.exists():
        return []
    chunks = []
    with path.open(encoding="utf-8") as stream:
        for line_no, line in enumerate(stream, 1):
            if not line.strip():
                continue
            try:
                chunks.append(CurriculumChunk.model_validate_json(line))
            except Exception as exc:
                raise ValueError(f"Invalid curriculum record at {path}:{line_no}: {type(exc).__name__}") from exc
    return chunks


def discover_lessons(chunks: list[CurriculumChunk]) -> list[dict]:
    """Return lesson IDs, exact source lesson labels, page citations and status."""
    lessons: dict[tuple[str, str, str], dict] = {}
    for chunk in chunks:
        key = (chunk.subject, chunk.lesson_id or "", chunk.lesson)
        record = lessons.setdefault(key, {
            "subject": chunk.subject,
            "lesson_id": chunk.lesson_id,
            "lesson": chunk.lesson,
            "topic_id": chunk.topic_id,
            "grade": chunk.grade,
            "review_status": chunk.review_status,
            "source_file": chunk.source_file,
            "textbook_title": chunk.textbook_title,
            "textbook_edition": chunk.textbook_edition,
            "pages": set(),
            "printed_pages": set(),
            "chunk_count": 0,
        })
        record["pages"].add(chunk.page_number)
        if chunk.printed_page_number is not None:
            record["printed_pages"].add(chunk.printed_page_number)
        record["chunk_count"] += 1
        if chunk.review_status != "reviewed":
            record["review_status"] = "unreviewed"
    result = list(lessons.values())
    for record in result:
        record["pages"] = sorted(record["pages"])
        record["printed_pages"] = sorted(record["printed_pages"])
    return sorted(result, key=lambda x: (x["subject"].casefold(), min(x["pages"]), x["lesson"].casefold()))


def serving_chunks(chunks: list[CurriculumChunk], *, subject: str | None = None) -> list[CurriculumChunk]:
    return [chunk for chunk in chunks if chunk.review_status == "reviewed"
            and (subject is None or chunk.subject.casefold() == subject.casefold())]
