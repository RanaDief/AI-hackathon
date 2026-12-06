# AI Architecture

```
frontend ──HTTP/SSE──▶ api/v1/routes ──▶ services / automation engine ──▶ AIProvider ──▶ Claude API
```

## Layers (backend/app)

| Path | Responsibility |
|---|---|
| `ai/types.py` | Provider-agnostic `ChatMessage`, `CompletionRequest`, `CompletionResult` |
| `ai/providers/base.py` | `AIProvider` interface: `complete()` and `stream()` |
| `ai/providers/anthropic_provider.py` | Claude implementation (official `anthropic` SDK) |
| `ai/providers/mock_provider.py` | Offline echo provider for UI work and tests |
| `ai/providers/factory.py` | Picks the provider from `AI_PROVIDER` |
| `ai/prompts/*.md` | System prompts; load with `load_prompt("name", **vars)` |
| `automation/` | Workflow engine: chain `PromptStep`s and Python `TransformStep`s |
| `services/` | Use cases called by routes (e.g. `ChatService`) |

## Claude defaults

- Model `claude-opus-5-5` (`ANTHROPIC_MODEL`), adaptive thinking, effort `medium` (`AI_EFFORT`).
- Requests stream under the hood to avoid HTTP timeouts on long outputs.
- Server-side refusal fallback is on (`fallbacks: "default"`): if the model declines on a safety
  classifier, the API retries on a fallback model in the same call. Remove `fallbacks`/`betas`
  in `anthropic_provider.py` to opt out.

### Credentials

Use one of:

1. `ant auth login` (browser sign-in to a Claude Console account; the SDK picks it up automatically), or
2. `ANTHROPIC_API_KEY=...` in `backend/.env`.

No credentials yet? Set `AI_PROVIDER=mock` to build the UI against the echo provider.

## Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/health` | Health check |
| POST | `/api/v1/chat` | Full reply: `{messages: [{role, content}], system_prompt?}` |
| POST | `/api/v1/chat/stream` | SSE: `{"type":"delta","text"}` … `{"type":"done"}` or `{"type":"error"}` |
| GET | `/api/v1/workflows` | List workflows |
| POST | `/api/v1/workflows/{id}/runs` | Run a workflow: `{input}` → step outputs + final output |

## Extending

- **New workflow:** define a `Workflow` in `automation/registry.py` and add it to `WORKFLOWS`.
- **New prompt:** drop `my_prompt.md` in `ai/prompts/`.
- **New provider:** subclass `AIProvider`, register it in `factory.py`, add its name to `ai_provider` in `core/config.py`.
- **New endpoint:** add a module in `api/v1/routes/`, include it in `api/v1/router.py`.
