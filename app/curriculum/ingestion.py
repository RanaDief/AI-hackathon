"""Reproducible PDF extraction and validated JSONL export."""
import json
import io
import shutil
import subprocess
import tempfile
import re
import unicodedata
import re
from pathlib import Path
from .chunking import chunk_pages


def extract_pdf_pages(path: str | Path, *, ocr: bool = False, ocr_languages: str = "ara+eng",
                      page_numbers: set[int] | None = None) -> tuple[list[dict], list[dict]]:
    """Return one page-preserving record per PDF page and extraction errors.

    OCR is explicit. Each page says whether its text came from a PDF text layer
    or OCR; OCR errors are page scoped so one bad scan does not discard a book.
    """
    path = Path(path)
    if not path.is_file():
        raise FileNotFoundError(path)
    pages, errors = [], []
    image_api = None
    temporary_ocr_dir = None
    if ocr:
        try:
            from PIL import Image, ImageFilter, ImageOps
        except ImportError as exc:
            raise RuntimeError("OCR requires Pillow, the Tesseract executable, and the requested traineddata.") from exc
        if not shutil.which("tesseract"):
            raise RuntimeError("Tesseract executable is missing. Install it and ensure it is on PATH.")
        try:
            languages_output = subprocess.run(["tesseract", "--list-langs"], check=True, capture_output=True, text=True, timeout=15).stdout
            installed_languages = set(languages_output.splitlines()[1:])
        except Exception as exc:
            raise RuntimeError(f"Tesseract is not ready: {type(exc).__name__}. Install Tesseract and its traineddata files.") from exc
        required_languages = set(ocr_languages.split("+"))
        missing_languages = required_languages - installed_languages
        if missing_languages:
            raise RuntimeError(f"Missing Tesseract language data: {', '.join(sorted(missing_languages))}. Install the traineddata and verify with tesseract --list-langs.")
        image_api = (Image, ImageFilter, ImageOps)
        # The image file is placed under the project working directory. This
        # also works in restricted desktop sandboxes where Tesseract subprocesses
        # cannot reopen images created in the global temporary directory.
        temporary_ocr_dir = tempfile.TemporaryDirectory(prefix=".hodhod-ocr-", dir=Path.cwd())
    try:
        import pymupdf as fitz
        doc = fitz.open(path)
        Image, ImageFilter, ImageOps = image_api or (None, None, None)
        for number, page in enumerate(doc, 1):
            if page_numbers is not None and number not in page_numbers:
                continue
            text = page.get_text("text") or ""
            method = "text_layer"
            confidence = None
            if ocr and not text.strip():
                method = "ocr"
                try:
                    # Render at 300 dpi, grayscale, autocontrast and mild denoise.
                    pix = page.get_pixmap(matrix=fitz.Matrix(300/72, 300/72), colorspace=fitz.csGRAY, alpha=False)
                    image = Image.open(io.BytesIO(pix.tobytes("png")))
                    image = ImageOps.autocontrast(image).filter(ImageFilter.MedianFilter(size=3))
                    image_path = Path(temporary_ocr_dir.name) / f"page-{number}.png"
                    image.save(image_path, format="PNG")
                    completed = subprocess.run(["tesseract", str(image_path), "stdout", "-l", ocr_languages,
                                                "--oem", "1", "--psm", "3"],
                                               check=False, capture_output=True, text=True, timeout=300)
                    if completed.returncode:
                        raise RuntimeError(completed.stderr.strip() or f"Tesseract exited {completed.returncode}")
                    text = completed.stdout
                    text = unicodedata.normalize("NFKC", text).replace("\x0c", "")
                    text = re.sub(r"[\u200e\u200f\u202a-\u202e\u2066-\u2069]", "", text)
                    text = re.sub(r"[ \t]+\n", "\n", text).strip()
                except Exception as exc:
                    text = ""
                    errors.append({"page_number": number, "error": f"{type(exc).__name__}: {str(exc)[:160]}"})
            pages.append({"page_number": number, "text": text, "extraction_method": method,
                          "ocr_languages": ocr_languages if method == "ocr" else None,
                          "ocr_confidence": confidence})
        return pages, errors
    except ImportError:
        if ocr:
            raise RuntimeError("OCR requires PyMuPDF to render scanned PDF pages.")
    try:
        from pypdf import PdfReader
        reader = PdfReader(str(path), strict=False)
        for number, page in enumerate(reader.pages, 1):
            if page_numbers is not None and number not in page_numbers:
                continue
            try:
                pages.append({"page_number": number, "text": page.extract_text() or ""})
            except Exception as exc:
                pages.append({"page_number": number, "text": ""})
                errors.append({"page_number": number, "error": type(exc).__name__})
        return pages, errors
    except ImportError as exc:
        raise RuntimeError("Install PyMuPDF (recommended) or pypdf to extract PDFs.") from exc
    finally:
        if temporary_ocr_dir is not None:
            temporary_ocr_dir.cleanup()


def ingest_pdf(path: str | Path, manifest: dict, *, max_chars: int = 1200, ocr: bool = False, ocr_languages="ara+eng"):
    pages, errors = extract_pdf_pages(path,ocr=ocr,ocr_languages=ocr_languages)
    return chunk_extracted_pages(pages, manifest, source_file=str(path), errors=errors, max_chars=max_chars)


def chunk_extracted_pages(pages: list[dict], manifest: dict, *, source_file: str, errors=None, max_chars=1200):
    manifest = {**manifest, "source_file": source_file}
    if "lessons" in manifest:
        manifest = expand_lesson_manifest(manifest, pages)
    chunks = chunk_pages(pages, manifest, max_chars=max_chars)
    empty_pages = [p["page_number"] for p in pages if not p["text"].strip()]
    ocr_pages = [p for p in pages if p.get("extraction_method") == "ocr"]
    lesson_counts = {}
    for chunk in chunks:
        key = chunk.lesson_id or chunk.lesson
        lesson_counts.setdefault(key, {"lesson": chunk.lesson, "chunks": 0, "pages": set()})
        lesson_counts[key]["chunks"] += 1
        lesson_counts[key]["pages"].add(chunk.page_number)
    lesson_counts = {key: {**value, "pages": sorted(value["pages"])} for key, value in lesson_counts.items()}
    return chunks, {"page_count": len(pages), "text_layer_pages": sum(p.get("extraction_method") == "text_layer" for p in pages),
                    "ocr_pages": len(ocr_pages), "ocr_nonempty_pages": sum(bool(p["text"]) for p in ocr_pages),
                    "empty_pages": empty_pages, "lesson_counts": lesson_counts,
                    "errors": errors or []}


def _lesson_objective(text: str, language: str) -> str:
    if language == "ar":
        match = re.search(r"في نهاية هذا الدرس[\s\S]*?أهداف الدرس", text)
        if match:
            block = match.group(0).replace("أهداف الدرس", "")
            block = re.sub(r"في نهاية هذا الدرس،?\s*سأكون قادرًا على أن:؟?", "", block)
            lines = [re.sub(r"^[\s.:،؛•ـ٠١٢٣٤٥٦٧٨٩()]+", "", line).strip().rstrip(" .،؛:") for line in block.splitlines()]
            lines = [line for line in lines if len(line) > 5]
            return " ".join(lines)
    else:
        match = re.search(r"Learning Targets?\s*([\s\S]*?)\n\s*ACCESS\b", text, re.I)
        if match:
            block = match.group(1)
            lines = [re.sub(r"^[\s.0-9«»|*•]+", "", line).strip() for line in block.splitlines()]
            lines = [line for line in lines if len(line) > 12 and not re.fullmatch(r"[0-9\W]+", line)]
            return " ".join(lines)
    raise ValueError("Could not extract the lesson objective from its source page; review the page and set it explicitly in the manifest.")


def expand_lesson_manifest(manifest: dict, pages: list[dict]) -> dict:
    """Resolve compact TOC rows to page-ranged, source-derived lesson metadata."""
    raw_lessons = manifest.get("lessons", [])
    if not raw_lessons:
        raise ValueError("A lesson manifest must include at least one lesson.")
    offset = int(manifest.get("printed_page_offset", 0))
    language = "ar" if manifest.get("source_language", "").casefold() in {"arabic", "ar"} else "en"
    page_count = max((int(p["page_number"]) for p in pages), default=0)
    parsed = []
    for row in raw_lessons:
        if isinstance(row, dict):
            item = dict(row)
        else:
            lesson_id, title, concept, printed_start, *extra = row
            item = {"lesson_id": lesson_id, "lesson": title, "concept": concept,
                    "printed_page_start": printed_start}
            if extra and extra[0]:
                item["topic_id"] = extra[0]
            if len(extra) > 1 and extra[1] is not None:
                item["printed_page_end"] = extra[1]
        parsed.append(item)
    parsed.sort(key=lambda x: int(x["printed_page_start"]))
    page_map = {int(p["page_number"]): p for p in pages}
    for index, item in enumerate(parsed):
        start = int(item.pop("printed_page_start")) + offset
        end_override = item.pop("printed_page_end", None)
        end = (int(end_override) + offset if end_override is not None else
               int(parsed[index + 1]["printed_page_start"]) + offset - 1 if index + 1 < len(parsed) else page_count)
        objective_page = int(item.get("objective_page", start))
        if not item.get("learning_objective"):
            source_page = page_map.get(objective_page)
            if not source_page or not source_page.get("text"):
                raise ValueError(f"Lesson {item['lesson_id']} objective source page {objective_page} has no extracted text.")
            try:
                item["learning_objective"] = _lesson_objective(source_page["text"], language)
            except ValueError as exc:
                raise ValueError(f"Lesson {item['lesson_id']} on PDF page {objective_page}: {exc}") from exc
        item["page_ranges"] = item.get("page_ranges") or [[start, end]]
        item["review_status"] = manifest.get("lesson_review_status", {}).get(item["lesson_id"], item.get("review_status", manifest.get("review_status", "unreviewed")))
    common = {key: value for key, value in manifest.items() if key not in {"lessons", "lesson_review_status"}}
    return {**common, "lessons": parsed}


def write_jsonl(chunks, output_path: str | Path) -> int:
    path = Path(output_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as stream:
        for chunk in chunks:
            stream.write(chunk.model_dump_json() + "\n")
    return len(chunks)


def read_jsonl(path: str | Path):
    from .models import CurriculumChunk
    chunks = []
    with Path(path).open(encoding="utf-8") as stream:
        for line_number, line in enumerate(stream, 1):
            try:
                chunks.append(CurriculumChunk.model_validate_json(line))
            except Exception as exc:
                raise ValueError(f"Invalid curriculum chunk on line {line_number}: {type(exc).__name__}") from exc
    return chunks
