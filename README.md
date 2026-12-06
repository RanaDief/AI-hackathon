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

Requirements: Python 3.11+, Node.js 20+.

```bash
make setup            # creates backend/.venv and installs npm packages
cp backend/.env.example backend/.env   # then add your credentials
make dev              # backend on :8000, frontend on :5173
```

- UI: http://localhost:5173
- API docs (Swagger): http://localhost:8000/docs

Run `make help` to see every command.

## Workflow

- `main` — stable, demo-ready
- `development` — integration branch; all work merges here through PRs
- `feature/*`, `fix/*`, `chore/*` — short-lived branches off `development`

See [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) for branch, commit and naming conventions, and [docs/AI_ARCHITECTURE.md](docs/AI_ARCHITECTURE.md) for how the AI layer is organized.

## License

MIT — see [LICENSE](LICENSE).
