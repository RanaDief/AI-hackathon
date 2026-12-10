"""Extract and create unreviewed lesson records for the two supplied textbooks."""
import argparse
import json
from collections import Counter
from pathlib import Path
import sys

PROJECT_ROOT=Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0,str(PROJECT_ROOT))

from app.curriculum.ingestion import extract_pdf_pages, chunk_extracted_pages
from app.curriculum.models import CurriculumChunk


def write_pages(path: Path, pages):
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as stream:
        for page in pages:
            stream.write(json.dumps(page, ensure_ascii=False) + "\n")


def apply_page_corrections(book_key, pages, correction_path):
    corrections=json.loads(Path(correction_path).read_text(encoding="utf-8")).get(book_key,[])
    by_page={page["page_number"]:page for page in pages}
    applied=[]
    for correction in corrections:
        page=by_page.get(correction["page_number"])
        if page is None:
            raise ValueError(f"OCR correction references missing PDF page {correction['page_number']}.")
        if correction["find"] in page["text"]:
            page["text"]=page["text"].replace(correction["find"],correction["replace"],1)
            correction_status="applied"
        elif correction["replace"] in page["text"]:
            correction_status="already_applied"
        else:
            raise ValueError(f"Expected OCR text not found on PDF page {correction['page_number']}; inspect the original page before continuing.")
        applied.append({**correction,"status":correction_status})
    return applied


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--math-pdf", required=True)
    parser.add_argument("--social-pdf", required=True)
    parser.add_argument("--manifest", default="data/manifests/supplied_sources.json")
    parser.add_argument("--ocr-corrections",default="data/manifests/ocr_corrections.json")
    parser.add_argument("--output-dir", default="data/curriculum")
    parser.add_argument("--math-languages", default="eng", help="The supplied Math_EN PDF is English; use eng.")
    parser.add_argument("--social-languages", default="ara+eng")
    parser.add_argument("--reuse-page-extracts", action="store_true", help="Reuse existing page JSONL files rather than running OCR again")
    args = parser.parse_args()

    manifest = json.loads(Path(args.manifest).read_text(encoding="utf-8"))
    output_dir = Path(args.output_dir)
    reports = {}
    for key, pdf, languages, stem, use_ocr in (
        ("math", args.math_pdf, args.math_languages, "math", True),
        ("social_studies", args.social_pdf, args.social_languages, "social_studies", True),
    ):
        page_file = output_dir / "source_extracts" / f"{stem}_pages.jsonl"
        if args.reuse_page_extracts and page_file.exists():
            pages=[json.loads(line) for line in page_file.read_text(encoding="utf-8").splitlines() if line.strip()]
            errors=[]
        else:
            pages, errors = extract_pdf_pages(pdf, ocr=use_ocr, ocr_languages=languages)
        corrections=apply_page_corrections(key,pages,args.ocr_corrections)
        write_pages(page_file, pages)
        chunks, report = chunk_extracted_pages(
            pages, manifest[key], source_file=str(Path(pdf).resolve()), errors=errors
        )
        chunk_file = output_dir / "review" / f"{stem}_chunks.jsonl"
        write_pages(chunk_file, [chunk.model_dump(mode="json") for chunk in chunks])
        # Validate the serialized review artifact before reporting it.
        validated = [CurriculumChunk.model_validate_json(line) for line in chunk_file.read_text(encoding="utf-8").splitlines()]
        report.update({
            "source": Path(pdf).name,
            "source_bytes": Path(pdf).stat().st_size,
            "textbook_title_from_manifest": manifest[key]["textbook_title"],
            "textbook_edition_record": manifest[key]["textbook_edition"],
            "source_language": manifest[key]["source_language"],
            "manual_ocr_corrections": corrections,
            "ocr_languages": languages,
            "page_extract_file": str(page_file),
            "review_chunk_file": str(chunk_file),
            "chunks_written": len(validated),
            "review_status": sorted({chunk.review_status for chunk in validated}),
            "subjects": sorted({chunk.subject for chunk in validated}),
            "topic_ids": sorted({chunk.topic_id for chunk in validated if chunk.topic_id}),
            "fraction_lesson_found": any("fraction" in chunk.lesson.casefold() for chunk in validated),
            "text_layer_and_ocr_pages": dict(Counter(page["extraction_method"] for page in pages)),
        })
        reports[key] = report

    output_dir.mkdir(parents=True, exist_ok=True)
    report_path = output_dir / "source_ingestion_report.json"
    report_path.write_text(json.dumps(reports, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"report": str(report_path), "sources": reports}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
