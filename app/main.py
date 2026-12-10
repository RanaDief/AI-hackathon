"""Command-line entry point for curriculum ingestion and the offline MVP demo."""
import argparse
import json
import logging
from pathlib import Path
from app.assessment.items import FRACTION_ITEMS
from app.curriculum.embeddings import TestHashEmbedder
from app.curriculum.ingestion import ingest_pdf, read_jsonl, write_jsonl
from app.curriculum.models import CurriculumChunk
from app.curriculum.retrieval import CurriculumRetriever, ChromaReviewIndex
from app.llm.factory import get_provider
from app.student.database import StudentDatabase
from app.agent.graph import run_learning_step
from app.config.settings import settings
from app.evaluation import evaluate_records


def _synthetic_fraction_evidence():
    item = FRACTION_ITEMS[0]
    return [CurriculumChunk(chunk_id="synthetic://fractions:1:0", grade=4, subject="Mathematics", lesson="Fractions",
        concept=item.concept, learning_objective=item.learning_objective, textbook_title="Synthetic demonstration fixture", textbook_edition="not an official textbook",
        page_number=1, source_file="synthetic://demo", review_status="synthetic",
        text="البسط يمثل الأجزاء المختارة. ويمثل المقام الأجزاء المتساوية كلها.")]


def run_demo(subject: str, answer: str | None = None, synthetic_fixtures=False):
    if subject == "nile":
        return {"scenario":"nile_river","status":"AWAITING_CURRICULUM","message":"No Nile lesson will run until reviewed source text and verified textbook metadata are available."}
    if subject != "fractions":
        raise ValueError("Supported scenarios: fractions, nile")
    if not synthetic_fixtures:
        return {"scenario":"fractions","status":"AWAITING_CURRICULUM","message":"Run with --synthetic-fixtures for an explicitly labelled offline fixture, or ingest reviewed official source material."}
    chunks = _synthetic_fraction_evidence()
    item = FRACTION_ITEMS[0]
    db = StudentDatabase()
    student_id = db.create_student("Demo learner", interests=["food"])
    result = run_learning_step(student_id=student_id,item=item,response=answer or item.correct_answer,
        retriever=CurriculumRetriever(chunks,TestHashEmbedder(),threshold=.01),provider=get_provider(),db=db)
    result["curriculum_source_status"] = "SYNTHETIC_ONLY_NOT_OFFICIAL"
    return result


def _select_manifest(path, source_key=None, lesson_ids=None):
    manifest=json.loads(Path(path).read_text(encoding="utf-8"))
    if source_key:
        manifest=manifest[source_key]
    if lesson_ids:
        selected=[]
        for lesson in manifest.get("lessons",[]):
            lesson_id=lesson.get("lesson_id") if isinstance(lesson,dict) else lesson[0]
            if lesson_id in lesson_ids:
                selected.append(lesson)
        missing=set(lesson_ids)-{x.get("lesson_id") if isinstance(x,dict) else x[0] for x in selected}
        if missing:
            raise ValueError(f"Unknown lesson ID(s) in manifest: {', '.join(sorted(missing))}")
        manifest={**manifest,"lessons":selected}
    return manifest


def ingest_command(args):
    manifest = _select_manifest(args.manifest,args.source_key,args.lesson_id)
    chunks, report = ingest_pdf(args.pdf,manifest,max_chars=args.max_chars,ocr=args.ocr,ocr_languages=args.ocr_languages)
    count = write_jsonl(chunks,args.output)
    return {"chunks_written":count,"report":report,"output":args.output,
            "index_eligible":all(c.review_status in {"reviewed","synthetic"} for c in chunks) and bool(chunks)}


def rebuild_index_command(args):
    from app.curriculum.retrieval import ChromaCurriculumIndex
    manifest=_select_manifest(args.manifest,args.source_key,args.lesson_id)
    chunks,report=ingest_pdf(args.pdf,manifest,max_chars=args.max_chars,ocr=args.ocr,ocr_languages=args.ocr_languages)
    if not chunks:
        raise RuntimeError("No text chunks were extracted; index rebuild was not run.")
    if any(chunk.review_status!="reviewed" for chunk in chunks):
        raise ValueError("Only educator-reviewed curriculum may enter the official serving index.")
    index=ChromaCurriculumIndex(args.index_path)
    index.rebuild(chunks)
    return {"chunks_indexed":len(chunks),"page_report":report,"index_path":args.index_path,"review_status":"reviewed"}


def main(argv=None):
    parser=argparse.ArgumentParser(prog="hodhod",description="Offline-first HODHOD AI MVP tools")
    sub=parser.add_subparsers(dest="command",required=True)
    demo=sub.add_parser("demo",help="Run a bounded learning scenario")
    demo.add_argument("scenario",choices=["fractions","nile"])
    demo.add_argument("--answer",help="Answer the synthetic fractions diagnostic")
    demo.add_argument("--synthetic-fixtures",action="store_true",help="Explicitly use non-official test-only curriculum")
    ingest=sub.add_parser("ingest",help="Extract a PDF into validated page-tagged JSONL")
    ingest.add_argument("pdf")
    ingest.add_argument("--manifest",required=True,help="JSON with verified grade, subject, lesson, objective, title, edition, and review status")
    ingest.add_argument("--source-key",help="Select a nested source manifest, e.g. math or social_studies")
    ingest.add_argument("--lesson-id",action="append",help="Limit ingestion to a selected lesson ID (repeatable)")
    ingest.add_argument("--output",default="data/curriculum/review.jsonl")
    ingest.add_argument("--max-chars",type=int,default=1200)
    ingest.add_argument("--ocr",action="store_true",help="OCR empty scanned pages (requires Tesseract Arabic data, pytesseract and Pillow)")
    ingest.add_argument("--ocr-languages",default="ara+eng")
    rebuild=sub.add_parser("rebuild-index",help="Extract and rebuild the Chroma index from educator-reviewed curriculum")
    rebuild.add_argument("pdf"); rebuild.add_argument("--manifest",required=True)
    rebuild.add_argument("--source-key",help="Select a nested source manifest, e.g. math or social_studies")
    rebuild.add_argument("--lesson-id",action="append",help="Index only educator-approved lesson IDs (repeatable)")
    rebuild.add_argument("--index-path",default=settings.chroma_path); rebuild.add_argument("--max-chars",type=int,default=1200)
    rebuild.add_argument("--ocr",action="store_true"); rebuild.add_argument("--ocr-languages",default="ara+eng")
    evaluate=sub.add_parser("evaluate",help="Compute metrics from a reviewed, labeled evaluation JSONL file")
    evaluate.add_argument("dataset",help="JSONL with metric-specific labels; empty files report NOT_MEASURED")
    init_db=sub.add_parser("init-db",help="Create or migrate the configured SQLite database")
    init_db.add_argument("--path",default=settings.database_path)
    review_index=sub.add_parser("index-review",help="Build the separate curator-only Chroma index for unreviewed JSONL")
    review_index.add_argument("chunks",nargs="+",help="Unreviewed curriculum JSONL files")
    review_index.add_argument("--index-path",default="data/curriculum/review/chroma")
    web=sub.add_parser("web",help="Run the loopback-only Arabic demo interface")
    web.add_argument("--host",default=settings.web_host)
    web.add_argument("--port",type=int,default=settings.web_port)
    args=parser.parse_args(argv)
    logging.basicConfig(level=logging.INFO,format="%(asctime)s %(levelname)s %(name)s %(message)s")
    if args.command=="web":
        from app.web_demo import serve
        serve(args.host,args.port)
        return 0
    if args.command=="demo":
        result=run_demo(args.scenario,args.answer,args.synthetic_fixtures)
    elif args.command=="rebuild-index":
        result=rebuild_index_command(args)
    elif args.command=="init-db":
        StudentDatabase(args.path)
        result={"database_path":args.path,"status":"ready"}
    elif args.command=="evaluate":
        records=[json.loads(line) for line in Path(args.dataset).read_text(encoding="utf-8").splitlines() if line.strip()]
        result={"dataset":args.dataset,"metrics":evaluate_records(records),"note":"Descriptive measurements only; inspect dataset labels and sample sizes."}
    elif args.command=="index-review":
        from app.curriculum.retrieval import ChromaReviewIndex
        chunks=[]
        for filename in args.chunks:
            chunks.extend(read_jsonl(filename))
        index=ChromaReviewIndex(args.index_path,embedder=TestHashEmbedder())
        index.rebuild(chunks)
        result={"chunks_indexed":len(chunks),"index_path":args.index_path,
                "collection":"curriculum_review_only","review_status":"unreviewed",
                "note":"Deterministic test embeddings; curator-only, never used to serve learner content."}
    else:
        result=ingest_command(args)
    print(json.dumps(result,ensure_ascii=False,indent=2,default=lambda x:x.model_dump() if hasattr(x,"model_dump") else str(x)))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
