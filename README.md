# HODHOD AI — staged implementation

HODHOD is an Arabic-first Grade 4 learning prototype with a local interactive web experience, SQLite learning history, a LangGraph learning cycle, curriculum ingestion, and configurable model providers. The default provider is a deterministic fixture, not a generative model. Supplied textbook content has been extracted into a curator-only review area; no source is approved for student teaching yet.

## Implemented workflow

- Exact deterministic checking for numeric and equivalent fraction answers.
- Synthetic fraction diagnostic, practice, and different-context transfer items.
- LangGraph orchestration when installed, with a bounded deterministic fallback for core offline operation.
- SQLite profiles, consent-based saving, observations, mastery, misconception counts, review queue, and deletion.
- Arabic RTL local web experience with interactive fraction activities, progress, and session continuity.
- PyMuPDF-first PDF extraction, pypdf fallback, optional OCR, metadata validation, JSONL export, and Chroma/BGE-M3 indexing adapters.
- Evidence-filtered retrieval, no-grounding outcome, typed activity templates, and a verification gate.
- Actual lesson discovery for both supplied books, page-numbered review chunks, a separate curator-only Chroma staging collection, and loopback review pages.
- Mock default provider; optional Ollama and Gemini adapters.

See [architecture](docs/ARCHITECTURE.md), [dataset workflow](docs/DATASET_GUIDE.md), [testing](docs/TESTING.md), [limitations](docs/DECISIONS_AND_LIMITATIONS.md), and [requirement traceability](docs/REQUIREMENTS_TRACEABILITY.md).

## macOS setup

```bash
cd "/Users/sarahelshennawi/Desktop/AI Agent (Hackthon)"
python3 -m venv .venv-macos
source .venv-macos/bin/activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
cp .env.example .env
python -m pytest -q
```

The existing `.venv` in this checkout is a Windows environment; use a macOS virtual environment as shown above.

## Run locally

```bash
python -m app.main demo fractions --synthetic-fixtures --answer "4/3"
python -m app.main demo nile
python -m app.main init-db
python -m app.main web
```

Open `http://127.0.0.1:8000`. `WEB_HOST` defaults to `127.0.0.1`; use a trusted network only if intentionally overriding it. The default interface is local only. Progress storage uses `DATABASE_PATH` (default `data/hodhod.sqlite3`). Saving is opt-in in the UI; with consent off, the session is ephemeral.

## Curriculum ingestion and indexing

## Supplied textbook processing

The exact supplied files are listed in [source findings](docs/SUPPLIED_SOURCE_FINDINGS.md). The Math file is the **English** Primary 4 Mathematics Techbook, despite the request describing it as Arabic. Its contents page lists 50 lessons and no Fractions lesson. The Social Studies source has 14 lessons; Nile passages appear inside three named lessons. Extracted records remain unreviewed.

Install the OCR engine. Homebrew's Tesseract formula includes English data; fetch only the Arabic data used for the Social Studies scan pages:

```bash
brew install tesseract
curl --fail --location \
  https://raw.githubusercontent.com/tesseract-ocr/tessdata_fast/main/ara.traineddata \
  --output "$(brew --prefix)/share/tessdata/ara.traineddata"
tesseract --list-langs   # must include ara and eng
```

Install the Python packages in the setup section (`Pillow` is included in `requirements.txt`). Tesseract runs via its CLI, so pytesseract is not required. OCR defaults to `ara+eng`; for the supplied English Math file use `eng` to reduce Arabic-script recognition noise.

Run full page extraction and create the unreviewed per-lesson JSONL records:

```bash
python scripts/ingest_supplied_textbooks.py \
  --math-pdf "$HOME/Desktop/Math_EN_P4_T1 .pdf" \
  --social-pdf "$HOME/Desktop/Social_studies_prim4_t1 .pdf"
```

The output goes to `data/curriculum/source_extracts/`, `data/curriculum/review/`, and `data/curriculum/source_ingestion_report.json`. To reuse a completed extraction while regenerating metadata/chunks, append `--reuse-page-extracts`.

Build the separate curator-only Chroma review index using test embeddings:

```bash
python -m app.main index-review \
  data/curriculum/review/math_chunks.jsonl \
  data/curriculum/review/social_studies_chunks.jsonl \
  --index-path data/curriculum/review/chroma
```

This staging index is not the student-serving semantic index. Review the source chunks at `http://127.0.0.1:8000/curriculum/review`; the web app withholds those facts from learners. To approve selected lessons, record educator signoff in a copy of `data/manifests/supplied_sources.json` under `lesson_review_status`, then build the official BGE-M3 index only for approved IDs:

```bash
python -m app.main rebuild-index "$HOME/Desktop/Social_studies_prim4_t1 .pdf" \
  --manifest data/manifests/supplied_sources-reviewed.json \
  --source-key social_studies \
  --lesson-id city_appearance --lesson-id landforms --lesson-id natural_human_resources \
  --index-path data/chroma
```

The serving rebuild rejects any selected lesson that is not marked reviewed. BGE-M3 weights require `sentence-transformers` and are downloaded separately.

## Generic curriculum ingestion

For a new source, create a UTF-8 JSON manifest with metadata verified from the textbook itself. Never guess its title, edition, lesson, objective, page, or redistribution permission.

```bash
python -m app.main ingest "/path/to/textbook.pdf" \
  --manifest data/sources/lesson-manifest.json \
  --output data/curriculum/review.jsonl
```

For scanned pages, install Tesseract plus the appropriate traineddata and Pillow, then add `--ocr`. Inspect every page report and the JSONL text. Only an actual educator should mark content `review_status: "reviewed"`. Then rebuild the serving index:

```bash
python -m app.main rebuild-index "/path/to/textbook.pdf" \
  --manifest data/sources/lesson-reviewed-manifest.json \
  --index-path data/chroma
```

The index command requires `chromadb` and downloads/loads `BAAI/bge-m3` through Sentence Transformers. Those packages/model are not bundled. An empty extraction or unreviewed chunk is rejected.

## Providers

Mock is the default and works offline. For Ollama, install the service and model, then set `LLM_PROVIDER=ollama`. For Gemini, install `google-genai`, set `LLM_PROVIDER=gemini`, and configure `GEMINI_API_KEY` in the backend environment. Neither live provider is verified in this environment. Credentials must never be sent to the browser.

## Tests

```bash
python -m pytest -q
python -m compileall -q app
```

`test_gemini.py` is a credential-dependent manual smoke script and is not part of offline tests. See [TESTING.md](docs/TESTING.md) for actual coverage and evaluation metrics that remain unmeasured.

To compute descriptive metrics from a reviewed labeled JSONL file, run `python -m app.main evaluate /path/to/evaluation.jsonl`.

## Known limits

- The supplied Math PDF has been OCR'd on all 136 pages, but is English and does not contain a Fractions lesson. Page 6 is blank; all Math content remains unreviewed.
- Social Studies lesson text has been extracted, but not educator-approved. The Nile topic is assembled from named passages across three official lessons.
- Consequently, official fractions and Nile teaching remain unavailable. The fractions demo is synthetic and not approved for real learners.
- A curator-only Chroma review index uses deterministic test embeddings. The official BGE-M3 serving index remains empty pending signoff and model setup.
- Speech input/output, classroom sharing, a public API, and a full educator dashboard are not implemented.
- Evaluation scores, educational outcomes, latency targets, and curriculum accuracy are not measured.
