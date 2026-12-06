# Contributing Guide

## Branching model

| Branch | Purpose |
|---|---|
| `main` | Stable, demo-ready code. Only updated from `development` at release time. |
| `development` | Integration branch. Every feature lands here through a pull request. |
| `feature/<short-description>` | New functionality, e.g. `feature/email-automation-workflow` |
| `fix/<short-description>` | Bug fixes, e.g. `fix/chat-stream-reconnect` |
| `chore/<short-description>` | Tooling, config, dependencies, CI, e.g. `chore/update-eslint-config` |
| `docs/<short-description>` | Documentation only |
| `refactor/<short-description>` | Internal restructuring without behaviour change |

Rules:

- Branch names are **lowercase kebab-case**: `feature/document-summarizer`, not `Feature/DocumentSummarizer`.
- Always branch from the latest `development`:
  ```bash
  git checkout development && git pull
  git checkout -b feature/my-feature
  ```
- Open the pull request **into `development`**, never directly into `main`.
- Keep PRs focused on a single feature. Squash-merge is preferred.
- To move a single commit from another branch, use `git cherry-pick <sha>` onto a fresh branch from `development`.

## Commit messages

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <imperative summary>

feat(backend): add document summarization endpoint
fix(frontend): keep chat scrolled to the latest message
chore(ci): cache npm dependencies
```

Types: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `style`, `perf`, `ci`.
Scopes: `backend`, `frontend`, `ai`, `ci`, `docker`, `docs`.

## Naming conventions

### Backend (Python)

| Item | Convention | Example |
|---|---|---|
| Modules / files | `snake_case.py` | `chat_service.py` |
| Functions / variables | `snake_case` | `generate_completion()` |
| Classes | `PascalCase` | `AnthropicProvider` |
| Constants | `UPPER_SNAKE_CASE` | `DEFAULT_MAX_TOKENS` |
| API routes | plural, kebab-case nouns under `/api/v1` | `/api/v1/workflows` |

### Frontend (React + TypeScript)

| Item | Convention | Example |
|---|---|---|
| Components | `PascalCase.tsx`, one component per file | `ChatMessage.tsx` |
| Hooks | `useCamelCase.ts` | `useChatStream.ts` |
| Utilities / services | `camelCase.ts` | `apiClient.ts` |
| Pages | `<Name>Page.tsx` in `src/pages/` | `DashboardPage.tsx` |
| Types | `PascalCase` interfaces / types | `ChatMessage` |
| CSS custom properties | kebab-case | `--color-primary` |

## Definition of done

- `make lint` and `make test` pass.
- New config values are documented in `.env.example`.
- New endpoints are visible in the OpenAPI docs (`/docs`).
