# Implementation status

This is an implementation status report, not the initial prototype audit. The application now contains modular curriculum, assessment, persistence, teaching, verification, provider, web, and agent components. The official specification remains marked draft, and external curriculum approval is a real dependency.

## Implemented and checked

- Synthetic fraction learning workflow, deterministic fraction checker, interactive activity and transfer item selection.
- SQLite profiles, consent-aware persistent/ephemeral web sessions, observation timing, mastery, misconception counts, deletion and review queue.
- LangGraph StateGraph with bounded orchestration; tested with an isolated LangGraph install. Offline fallback remains available.
- PDF extraction APIs, metadata validation, page reports, OCR hook, Chroma/BGE-M3 integration, and safe reviewed-only index replacement code.
- Local web UI and routes. The safe default is loopback.
- Offline test suite and targeted integration checks; see `TESTING.md` for actual result.

## External or unverified work

- Math source is scanned and needs OCR plus manual verification. Tesseract/Arabic data is absent in the inspected runtime.
- Social Studies extraction is possible for most pages, but all selected passages and metadata need educator review.
- No source has verified title, edition, redistribution rights, lesson boundaries, or approval metadata. The serving curriculum index is therefore empty, and Nile remains unavailable.
- Chroma and BGE-M3 need optional package/model setup; no production index build has been verified.
- Ollama/Gemini credentials and live endpoints are not verified. Azure Speech, Whisper, and actual model streaming are not implemented.
- Evaluation dataset, measured educational quality, latency, and pilot outcomes are absent.
- UI is a local prototype, not a public API, classroom deployment, or production-grade child-data service.

## Repository facts

This checkout has no `.git` directory, so Git status/history cannot be reported. Its existing `.venv` is Windows-formatted; use a separate platform-native environment. `.env` is ignored and was not read into this report.
