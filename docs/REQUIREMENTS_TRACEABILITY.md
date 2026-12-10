# Requirements traceability

Status is judged against the acceptance criterion in the supplied **draft** specification. “Partially implemented” means code exists but the criterion is not established; synthetic fixtures do not qualify as official curriculum. Relevant test files: `tests/test_curriculum.py`, `test_assessment.py`, `test_foundation.py`, `test_agent_safety.py`, `test_web_demo.py`. Exact current run results are in `TESTING.md`.

## Curriculum and retrieval

| ID | Status | Evidence and remaining work |
|---|---|---|
| DAT-1 | PARTIALLY IMPLEMENTED | `app/curriculum/ingestion.py` uses PyMuPDF-first and pypdf fallback, optional OCR. Supplied math needs OCR; neither source has page-by-page review. |
| DAT-2 | PARTIALLY IMPLEMENTED | `models.py`/`chunking.py` validate required tags and page references. Official lesson chunks have not been reviewed. |
| DAT-3 | IMPLEMENTED BUT NOT VERIFIED | Chroma rebuild and BGE-M3 adapter exist; optional packages/model and a real approved corpus are not verified. |
| DAT-4 | PARTIALLY IMPLEMENTED | Synthetic fraction bank and misconception labels exist; items are not educator-reviewed and bank coverage target is not met. |
| DAT-5 | PARTIALLY IMPLEMENTED | Fraction misconception rules exist in code; no educator signoff or Nile list. |
| DAT-6 | PARTIALLY IMPLEMENTED | Prerequisite/planner support exists for limited concepts; complete educator-reviewed map absent. |
| DAT-7 | NOT IMPLEMENTED | Synthetic test fixtures exist, but the specified five profiles are not established as a reviewed profile set. |
| DAT-8 | BLOCKED | Edition, lesson list, and redistribution permissions have not been verified from sources. |
| RET-1 | IMPLEMENTED BUT NOT VERIFIED | In-memory and Chroma retrieval return citation metadata; no approved corpus and labeled relevance set. |
| RET-2 | IMPLEMENTED AND VERIFIED | Grade/subject/lesson filters precede ranking; covered by curriculum tests. |
| RET-3 | PARTIALLY IMPLEMENTED | Arabic/mixed query path exists, but no labeled bilingual retrieval set or Recall@5 result. |
| RET-4 | IMPLEMENTED AND VERIFIED | Threshold miss returns `NO_GROUNDING`; tests cover no-match behavior. |

## Assessment and learner model

| ID | Status | Evidence and remaining work |
|---|---|---|
| ASM-1 | PARTIALLY IMPLEMENTED | The current synthetic fractions flow starts with an assessment; every official lesson is not yet data-driven. |
| ASM-2 | IMPLEMENTED AND VERIFIED | Deterministic allowlisted arithmetic/fraction checker and tests; it does not delegate correctness to an LLM. |
| ASM-3 | PARTIALLY IMPLEMENTED | Bank-label mapping and confidence abstention path exist; classification target requires reviewed labeled evaluation. |
| ASM-4 | IMPLEMENTED AND VERIFIED | DB observation stores item, response, correctness, misconception, attempt and elapsed time. |
| ASM-5 | PARTIALLY IMPLEMENTED | Synthetic bank selector chooses another same-concept context; reviewed bank and general item generation are absent. |
| STM-1 | IMPLEMENTED AND VERIFIED | Transparent mastery deltas, clamping and different-context evidence are tested. |
| STM-2 | IMPLEMENTED AND VERIFIED | Misconception counts, last seen and triggering item are persisted/readable. |
| STM-3 | PARTIALLY IMPLEMENTED | Interests/preferences fields persist; comprehensive consented voice preference experience/personalized teaching is absent. |
| STM-4 | IMPLEMENTED AND VERIFIED | Shared SQLite schema, configured path, session continuity and reopen persistence are covered. |
| STM-5 | NOT IMPLEMENTED | Bayesian knowledge tracing is future scope per the specification. |

## Orchestration, teaching, and verification

| ID | Status | Evidence and remaining work |
|---|---|---|
| ORC-1 | IMPLEMENTED BUT NOT VERIFIED | Actual LangGraph StateGraph exists and targeted graph suite passed; full official scenarios cannot run without approved curriculum. |
| ORC-2 | PARTIALLY IMPLEMENTED | Planner chooses bounded actions from limited synthetic learner state; not every action/profile combination is accepted against educator judgments. |
| ORC-3 | PARTIALLY IMPLEMENTED | Fraction templates validate; no complete misconception-to-activity map including Nile. |
| ORC-4 | IMPLEMENTED AND VERIFIED | Configured attempt cap creates escalation; tests cover the cap. |
| ORC-5 | PARTIALLY IMPLEMENTED | Trace includes reasons/evidence in agent result; educator-facing trace UI is limited. |
| ORC-6 | PARTIALLY IMPLEMENTED | Typed state/contracts/templates validate much input; all tools are not exposed through uniform JSON-schema wrappers. |
| TCH-1 | PARTIALLY IMPLEMENTED | Evidence IDs are carried into response; Arabic explanation currently fixture-based, not an approved grounded generator. |
| TCH-2 | PARTIALLY IMPLEMENTED | Misconception-targeted fixture/planner path exists; reviewer judgment set is absent. |
| TCH-3 | IMPLEMENTED AND VERIFIED | Application-owned typed activity templates and parameter checks have unit coverage. |
| TCH-4 | PARTIALLY IMPLEMENTED | Interest is stored but not consistently used across all teaching contexts. |
| TCH-5 | PARTIALLY IMPLEMENTED | Simplify action exists; measurable readability criterion is not tested. |
| TCH-6 | NOT IMPLEMENTED | No narration script/TTS pipeline. |
| TCH-7 | BLOCKED | Nile retrieval, map and lesson facts await reviewed official curriculum. |
| TCH-8 | NOT IMPLEMENTED | Illustration generation is future scope. |
| VER-1 | PARTIALLY IMPLEMENTED | Lexical grounding/numeric guard withholds unsupported output; not a semantic entailment judge or adversarially validated dataset. |
| VER-2 | PARTIALLY IMPLEMENTED | Deterministic checker/activity validation covers current synthetic items, not every generated math statement. |
| VER-3 | PARTIALLY IMPLEMENTED | Output length/lexical rules are limited; vocabulary/readability/safety criteria are not fully evaluated. |
| VER-4 | NOT IMPLEMENTED | No bias review process/result. |
| VER-5 | PARTIALLY IMPLEMENTED | Bounded retries/escalation are present; approved static fallback content is absent. |
| VER-6 | PARTIALLY IMPLEMENTED | Main presentation path gates content, but comprehensive adversarial/code-path acceptance is not proven. |

## Voice, oversight, and non-functional requirements

| ID | Status | Evidence and remaining work |
|---|---|---|
| VOI-1 | NOT IMPLEMENTED | No Azure Speech adapter/configuration. |
| VOI-2 | NOT IMPLEMENTED | Whisper speech input is not included. |
| HUM-1 | PARTIALLY IMPLEMENTED | Reviewed-only index guard and synthetic item statuses exist; operational signoff for curriculum/items/rules is absent. |
| HUM-2 | IMPLEMENTED BUT NOT VERIFIED | Review queue listing/resolution and escalation exist; full educator workflow needs acceptance testing. |
| HUM-3 | PARTIALLY IMPLEMENTED | Saving is opt-in and voice/sharing are inactive; consent enforcement is not established for those unavailable features. |
| NFR-1 | PARTIALLY IMPLEMENTED | Citation/evidence gate exists; no approved factual lesson is currently served. |
| NFR-2 | PARTIALLY IMPLEMENTED | Current numerical assessment/activity checks are deterministic; universal displayed-math validation is not proven. |
| NFR-3 | IMPLEMENTED BUT NOT VERIFIED | Web page is Arabic RTL; full UI linguistic review is absent. |
| NFR-4 | PARTIALLY IMPLEMENTED | Some response length checks exist; section 5 per-step/sentence/encouragement limits lack comprehensive tests. |
| NFR-5 | PARTIALLY IMPLEMENTED | Numeric UI rejects free text and unsupported content is withheld; safety redirect coverage is limited. |
| NFR-6 | PARTIALLY IMPLEMENTED | Nickname, consent, PII screening, deletion; screening is heuristic and no real-child deployment is approved. |
| NFR-7 | IMPLEMENTED BUT NOT VERIFIED | Provider credentials are backend environment variables; no browser provider call exists; security review absent. |
| NFR-8 | PARTIALLY IMPLEMENTED | Decision reasons/evidence in result and review data; full educator display is limited. |
| NFR-9 | NOT MEASURED | No latency benchmark, streaming, or p95 measurements. |
| NFR-10 | PARTIALLY IMPLEMENTED | Provider/retrieval errors are surfaced and bounded; reviewed fallback content is unavailable. |
| NFR-11 | NOT IMPLEMENTED | Verified-response cache is absent. |
| NFR-12 | PARTIALLY IMPLEMENTED | Prompt templates/provider IDs exist; prompt versioning and model-call logging are incomplete. |
| NFR-13 | IMPLEMENTED AND VERIFIED | Provider interface/mock and offline tests; live providers remain unverified. |
| NFR-14 | PARTIALLY IMPLEMENTED | Metadata/item abstractions exist; concepts still require some code changes and full data-only extensibility is not proven. |
| NFR-15 | PARTIALLY IMPLEMENTED | Synthetic data is labeled and no outcome claims are made; final deliverable list must remain tied to verified integrations. |

## Acceptance scenarios

| Scenario | Status | Reason |
|---|---|---|
| Fractions, synthetic local workflow | IMPLEMENTED BUT NOT VERIFIED | Diagnostic, deterministic assessment, activity, transfer selection and persistence are exercised. Materials are synthetic, not official/educator-reviewed. |
| Fractions, official curriculum workflow | BLOCKED | No approved textbook chunks/items or redistribution permission. |
| Nile, official workflow | BLOCKED | No reviewed lesson material; intentionally returns `AWAITING_CURRICULUM`. |
