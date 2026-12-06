# AI Hackathon — AI Automation Platform

A full-stack starter for building AI automation tools: a **FastAPI** backend with a pluggable AI provider layer (Claude by default) and a **React + TypeScript** UI template.

> The product idea is still open. This repository gives the team a working base so we can start building features the moment the idea is chosen.

## Repository layout

```
.
├── backend/            # FastAPI app, AI providers, automation workflow engine
├── frontend/           # React + Vite + TypeScript UI template
├── docs/               # Contributing guide and architecture notes
├── scripts/            # Environment setup helpers
├── docker-compose.yml  # Full stack in containers
└── Makefile            # Common developer commands (`make help`)
```

## Quick start

Requirements: Python 3.11+, Node.js 22.12+ (or 24+).

```bash
make setup            # creates backend/.venv + backend/.env and installs npm packages
make dev              # backend on :8000, frontend on :5173
```

- UI: http://localhost:5173
- API docs (Swagger): http://localhost:8000/docs
- Port 8000 busy? `make dev BACKEND_PORT=8010`

### AI credentials

The backend calls Claude (`claude-opus-5-5`) through the official Anthropic SDK. Authenticate with either:

```bash
ant auth login                       # browser sign-in to a Claude Console account, or
ANTHROPIC_API_KEY=...                # set in backend/.env
```

No credentials yet? Set `AI_PROVIDER=mock` in `backend/.env` to develop the UI against an offline echo provider.

### Docker

```bash
make docker-up        # builds both images; UI + API on http://localhost:8080
```

The container reads `backend/.env`, so use `ANTHROPIC_API_KEY` there (an `ant auth login` profile on your machine is not visible inside the container).

Run `make help` to see every command.

## Continuous integration

GitHub Actions (`.github/workflows/ci.yml`) runs on every PR and push to `development` and `main`: ruff + pytest for the backend, and ESLint + typecheck + Vitest + build for the frontend.

## Workflow

- `main` — stable, demo-ready
- `development` — integration branch; all work merges here through PRs
- `feature/*`, `fix/*`, `chore/*` — short-lived branches off `development`

See [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) for branch, commit and naming conventions, and [docs/AI_ARCHITECTURE.md](docs/AI_ARCHITECTURE.md) for how the AI layer is organized.

## License

MIT — see [LICENSE](LICENSE).
