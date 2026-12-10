"""Page-preserving curriculum chunking; metadata must come from a reviewed manifest."""
from collections.abc import Iterable
from .models import CurriculumChunk


def chunk_pages(pages: Iterable[dict], manifest: dict, *, max_chars: int = 1200) -> list[CurriculumChunk]:
    pages = list(pages)
    lesson_specs = manifest.get("lessons")
    if lesson_specs is not None:
        common = {key: value for key, value in manifest.items() if key not in {"lessons", "page_ranges"}}
        result = []
        for lesson_spec in lesson_specs:
            lesson_metadata = {**common, **{k: v for k, v in lesson_spec.items() if k != "page_ranges"}}
            ranges = lesson_spec.get("page_ranges", [])
            if not ranges:
                raise ValueError(f"Lesson {lesson_spec.get('lesson_id', lesson_spec.get('lesson'))!r} has no page ranges")
            selected = [page for page in pages if any(int(start) <= int(page["page_number"]) <= int(end) for start, end in ranges)]
            result.extend(chunk_pages(selected, lesson_metadata, max_chars=max_chars))
        ids = [chunk.chunk_id for chunk in result]
        if len(ids) != len(set(ids)):
            raise ValueError("Lesson page ranges produced duplicate curriculum chunk IDs")
        return result
    printed_page_offset = int(manifest.get("printed_page_offset", 0))
    chunk_metadata = {key: value for key, value in manifest.items() if key != "printed_page_offset"}
    required = {"grade", "subject", "lesson", "concept", "learning_objective", "textbook_title", "textbook_edition", "source_file", "review_status"}
    missing = required - manifest.keys()
    if missing:
        raise ValueError(f"Missing curriculum metadata: {', '.join(sorted(missing))}")
    if max_chars < 50:
        raise ValueError("max_chars must be at least 50")
    results = []
    for page in pages:
        page_num = int(page["page_number"])
        # Keep logical Arabic text order; only normalize whitespace within the page.
        text = " ".join(page.get("text", "").split())
        # Split conservatively at whitespace; page and manifest metadata stay attached.
        while text:
            cut = min(max_chars, len(text))
            if cut < len(text):
                boundary = text.rfind(" ", 0, cut)
                if boundary > max_chars // 2:
                    cut = boundary
            piece, text = text[:cut].strip(), text[cut:].strip()
            if piece:
                base_id = f"{manifest['source_file']}:{page_num}"
                suffix = len(results)
                results.append(CurriculumChunk(
                    chunk_id=f"{base_id}:{suffix}", page_number=page_num,
                    printed_page_number=(page_num-printed_page_offset if page_num>printed_page_offset else None),
                    text=piece, **chunk_metadata
                ))
    return results
