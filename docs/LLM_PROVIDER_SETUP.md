# LLM Provider Setup

## Mock (default)

Set `LLM_PROVIDER=mock`. It is deterministic and offline, and its model ID is `deterministic-fixture-v1`. It is a test/demo fixture, not a generative model. It abstains on open-answer misconception classification and requires evidence before producing a fraction explanation.

## Ollama

Install Ollama separately, start the local service, and pull the configured model (default `qwen3:4b`). Set `LLM_PROVIDER=ollama`, `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, and `REQUEST_TIMEOUT_SECONDS`. The application checks `/api/tags` and fails clearly if unreachable. This runtime did not have Ollama installed, so operation is unverified.

## Gemini (optional)

Install `google-genai`, set `LLM_PROVIDER=gemini`, `GEMINI_MODEL`, and `GEMINI_API_KEY` in the backend environment only. The SDK and credentials are checked lazily. The key is never returned in errors or logs. No live request has been run; billing and API access are not assumed.

Never pass student identifiers or personal data in prompts. Provider output is untrusted and must pass application validation and grounding checks.
