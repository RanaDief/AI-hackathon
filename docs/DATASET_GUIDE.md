# Curriculum Dataset Guide

The supplied PDFs remain in the user's Desktop and are referenced by path; they are not copied into the project. Their text extracts and lesson chunks are stored in ignored local data folders. Metadata in `data/manifests/supplied_sources.json` records visible source titles, term, source language, and lesson headings, with review status set to `unreviewed`.

The ingestion API preserves one-based physical PDF page numbers and also stores the printed book page when it can be mapped from the contents page offset. It prefers PyMuPDF and falls back to pypdf. OCR page errors and blank pages are reported.

For the supplied Math PDF, PyMuPDF found raster scans on all 136 pages and no text layer. Tesseract 5.5.5 processed all 136 pages with `eng`; 135 had text, page 6 is blank, and there were no OCR process errors. The PDF is English-language, not Arabic. Its table of contents has 50 lessons and no Fractions lesson. “Fractions” appears in the introductory foreword about the broader program, but not as a lesson in this Term 1 book.

For Social Studies, PyMuPDF extracted text from 111 of 114 pages. Tesseract `ara+eng` was used on pages 1, 113, and 114; all three returned text and no process errors. Those are cover/back matter pages, not lesson material. The lesson records include the 14 named lessons in the contents page. Neither book is approved for teaching.

Each chunk includes `lesson_id`, source lesson title, `topic_id` when applicable, Grade, subject, concept, source-derived learning objective, title/edition record, physical PDF page and printed page where available, source filename, language, review status, plus text. Allowed review states are `synthetic`, `unreviewed`, and `reviewed`. The official Chroma serving index accepts only `reviewed` material. Unreviewed chunks can be indexed in the distinct curator-only collection and previewed by educators; that collection is never attached to learner retrieval.

Run both supplied books with `python scripts/ingest_supplied_textbooks.py --math-pdf <Math-pdf> --social-pdf <Social-pdf>`. The Math argument is OCR'd with `eng`; Social Studies uses `ara+eng` for blank pages. Tesseract CLI and Pillow are required. See README for Homebrew installation of Tesseract and Arabic traineddata.

To inspect page-preserving records before approval, run `python -m app.main index-review data/curriculum/review/math_chunks.jsonl data/curriculum/review/social_studies_chunks.jsonl`. This stores unreviewed chunks in `curriculum_review_only` using test-only hash vectors; do not use it for student serving. A reviewer must inspect original page images and text, confirm metadata and permissions, then record per-lesson signoff in a copied manifest under `lesson_review_status`. `python -m app.main rebuild-index <pdf> --manifest <reviewed-manifest.json> --source-key <subject> --lesson-id <approved-id>` uses BAAI/bge-m3 and Chroma and rejects unreviewed records. Test embeddings are never substituted for semantic embeddings.

## Reviewer workflow

1. Record source path, title/edition exactly as printed (or explicitly note if absent), Grade 4 lesson/page range, permission basis, reviewer, and review date in a source manifest. Do not infer missing fields.
2. Run ingestion and inspect its page report. For image-only pages, run OCR and compare every selected page to the original PDF image; repair OCR errors from the image.
3. Inspect each JSONL chunk for correctness, lesson boundaries, Arabic text integrity, concept/objective tags, and exact source page.
4. Have an educator review curriculum, original assessment items, misconception labels, and mastery rules. Record their signoff outside the system of record as needed; only then set `review_status` to `reviewed`.
5. Mark only signed-off lesson IDs reviewed. Rebuild the serving index for those lesson IDs and verify citations and Arabic/mixed-language retrieval against a manually labeled query set before enabling the lesson.

No supplied source is currently signed off. Redistribution permissions have not been established; do not publish the textbook text or a public index. The specified official Fraction flow cannot be grounded in this supplied Term 1 Math book; an Arabic Math source that includes the Fractions lesson is needed.
