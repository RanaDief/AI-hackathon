# Architecture

## Runtime

`app.main` exposes `demo`, `ingest`, `rebuild-index`, and `web`. Web starts an Arabic RTL local application on `127.0.0.1:8000` by default. The web workflow uses the shared configured SQLite path for learners who opt in to saved progress. With consent off, an ephemeral in-memory session is used. Session identifiers are random cookies; only a hash is persisted.

## Learning cycle

`app.agent.graph` validates learner input and dispatches to an actual LangGraph StateGraph when LangGraph is available. The graph observes, retrieves, assesses, persists, plans, teaches/verifies, and finishes with a typed state and human-readable decision trace. A bounded Python fallback preserves local operation without LangGraph. Numeric correctness is deterministic; model output never decides if arithmetic is right. Synthetic bank diagnosis handles wrong-choice patterns, and uncertain open answers abstain. Failed attempts are capped and can create a teacher review item.

The current assessment bank is synthetic. A later-item selector chooses same-concept items in a different context. A completed web attempt presents that next item rather than only returning an abstract transfer action.

## Curriculum and teaching

`app.curriculum` performs page-preserving PyMuPDF extraction with pypdf fallback, optional OCR hooks, Arabic text cleanup, metadata validation, chunking, embeddings, retrieval, and a persistent Chroma adapter. Retrieval filters by grade, subject, and optional lesson before semantic ranking. The serving index rejects anything except educator-reviewed content. Evidence failure yields `NO_GROUNDING`.

Activity shapes are application-owned. `validate_activity` independently checks known fraction parameters. `app.verification` uses evidence overlap and numeric token checks as a conservative heuristic. It is not a full entailment judge, readability analyzer, or cultural-bias detector; uncertain or unsupported output is withheld/escalated. There is no approved static lesson fallback yet.

## Persistence, consent, and privacy

SQLite stores synthetic nickname, interests, consent, observations (including attempt and elapsed time), mastery, misconception aggregates, sessions, and review tasks. Profile deletion cascades. The local page asks for save-progress consent and does not save when unchecked. Numeric answer routes reject nonnumeric text and obvious personal data. This screening is limited and is not suitable for real child accounts or public deployment. Teacher sharing and voice are not active.

## Providers and operations

The provider protocol is under `app/llm`. Mock is default; Ollama and Gemini adapters are optional and not live-verified. API credentials stay in the backend environment. `WEB_HOST`, `WEB_PORT`, and `DATABASE_PATH` are configurable. The application is a local prototype, not production deployment infrastructure.
