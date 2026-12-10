# Decisions and limitations

- Preserve the current modular Python architecture; keep mock as the offline default.
- The LangGraph StateGraph is used when the dependency is installed; a bounded Python fallback keeps local fallback paths available. LangGraph behavior has targeted automated coverage.
- Numeric mathematical correctness stays deterministic and is not delegated to an LLM.
- Test hashing is explicitly test-only; BGE-M3 is a separate production embedding adapter.
- Curriculum metadata and content must come from the PDF and actual educator review. No official title, edition, lesson, objective, permission, passage, or approval was fabricated.
- Assessment items are synthetic and labeled as such. The Nile path withholds facts until reviewed source evidence is available.
- Index rebuilding refuses unreviewed and empty inputs; Chroma rebuild/search/filters/citations have been exercised with a temporary index and deterministic test embeddings. BGE-M3 weights and an approved corpus have not been exercised.
- Optional OCR is implemented but depends on Tesseract with Arabic data, pytesseract, and Pillow. The math PDF is scanned; its 136 pages yielded no text. Social Studies yielded text on 111 of 114 pages; none is approved.
- The verifier's lexical/numeric heuristics are not a semantic entailment or bias judge. No accepted adversarial/reviewer dataset exists; supported fallback content is absent, so failures are withheld/escalated.
- The UI binds to loopback only and is a local prototype. It does not provide a public API, public deployment, production authentication, or real-child data safeguards. Progress saving is opt-in; real child information must not be entered.
- Provider interfaces exist for mock, Ollama, and Gemini. Live service access is unverified. Azure Speech TTS, Whisper speech input, a teacher sharing feature, streaming, and verified-content caching are not implemented.
- Evaluation harnesses calculate descriptive metrics from supplied labeled JSONL. No reviewed evaluation set exists, so educational quality, learning benefits, and latency objectives remain unmeasured.
