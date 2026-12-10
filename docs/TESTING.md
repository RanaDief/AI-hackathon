# Testing and evaluation

## Run checks

```bash
PYTHONPATH=/private/tmp/hodhod-langgraph${PYTHONPATH:+:$PYTHONPATH} python -m pytest -q
python -m compileall -q app scripts
```

Offline tests use temporary/in-memory SQLite, synthetic assessment fixtures, and test-only hash vectors. They do not need model credentials, Chroma, a GPU, or network access. `test_gemini.py` is a manual credential-dependent smoke script and is excluded from the offline suite.

The suite covers numeric/fraction checking, misconception labels/abstention, consent and deletion, mastery updates, metadata validation, retrieval filtering/no-grounding, activity validation, verifier behavior, bounded escalation, LangGraph transitions when the optional package is installed, and synthetic end-to-end agent behavior. A live HTTP workflow should also be checked with the `tests/test_web_demo.py` suite.

## Evaluation data

`app.evaluation` computes dataset-driven metrics from reviewed JSONL records. It reports sample counts and returns `NOT_MEASURED` for empty/missing denominators; it does not create benchmark outcomes. Each row uses a `metric` plus the fields for that metric:

- `retrieval_recall_at_5`: `expected_chunk_ids`, `retrieved_chunk_ids`.
- `classification_accuracy`: `expected_label`, `predicted_label`.
- `adaptation_agreement`: `expected_action`, `chosen_action`.
- `latency_ms`: `latency_ms`.
- `curriculum_support`: `claim_supported` boolean.
- `learning_outcome`: `pre_score`, `post_score` (descriptive paired mean change only; no causal claim).

Keep reviewed evaluation labels separate from synthetic fixtures. No labeled acceptance dataset is currently provided, so curriculum accuracy, misconception targets, adaptation agreement, Recall@5, latency targets, task completion, and learning outcomes are **NOT MEASURED**. No unit-test pass rate should be interpreted as educational validation.

## Current checks recorded

- Full regression suite with LangGraph and Chroma available through the isolated dependency path: **48 passed**, with one upstream LangChain pending-deprecation warning.
- `python -m compileall -q app scripts`: passed.
- CLI database initialization: passed.
- Empty evaluation dataset correctly reported all six metrics as `NOT_MEASURED` with sample size 0.
- Temporary Chroma integration test covers reviewed-only rebuild, Arabic query, grade/subject filters, citation metadata, and replacement; passed as part of the suite.
- Supplied textbook ingestion: Math 136 scanned pages OCR'd with English; 135 nonempty, one blank. Social Studies 111 text pages plus OCR on three scanned pages. The extract pipeline records physical and printed pages and has a source-checked correction for the Math OCR error “Milliard” → “Billion”.
- Source manifests discover 50 Math and 14 Social Studies lessons; outputs contain 137 and 108 lesson chunks respectively. All chunks are marked `unreviewed` pending educator review.
- A reviewer-only Chroma collection contains 245 unreviewed chunks, using test hash embeddings. It is not the student-serving index; production rebuild remains restricted to reviewed chunks and production embeddings.
- No Fractions lesson was found in the supplied English Math book. The Social Studies Nile topic draws on three source lessons, with source and printed page citations; learner routes keep both topics gated pending curriculum approval.
- Automated OCR and retrieval checks do not establish curriculum accuracy. The supplied Math book is English, the requested Arabic Math source was not present, and a human educator has not approved the extracted material.
