.DEFAULT_GOAL := help

BACKEND_DIR  := backend
FRONTEND_DIR := frontend
VENV         := $(BACKEND_DIR)/.venv
PYTHON       := $(VENV)/bin/python
# Override if 8000 is busy on your machine: `make dev BACKEND_PORT=8010`
BACKEND_PORT ?= 8000

.PHONY: help setup setup-backend setup-frontend dev dev-backend dev-frontend \
        test test-backend test-frontend lint lint-backend lint-frontend \
        format docker-up docker-down clean

help: ## Show available commands
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-16s\033[0m %s\n", $$1, $$2}'

# ---------- Setup ----------
setup: setup-backend setup-frontend ## Install all dependencies

setup-backend: ## Create the Python virtualenv and install backend deps
	./scripts/setup_ai_environment.sh

setup-frontend: ## Install frontend npm dependencies
	cd $(FRONTEND_DIR) && npm install

# ---------- Development ----------
dev: ## Run backend and frontend together
	@$(MAKE) -j2 dev-backend dev-frontend

dev-backend: ## Run the FastAPI server with auto-reload (BACKEND_PORT, default 8000)
	cd $(BACKEND_DIR) && .venv/bin/uvicorn app.main:app --reload --port $(BACKEND_PORT)

dev-frontend: ## Run the Vite dev server (port 5173), proxying /api to the backend
	cd $(FRONTEND_DIR) && VITE_PROXY_TARGET=http://localhost:$(BACKEND_PORT) npm run dev

# ---------- Quality ----------
test: test-backend test-frontend ## Run all tests

test-backend:
	cd $(BACKEND_DIR) && .venv/bin/pytest

test-frontend:
	cd $(FRONTEND_DIR) && npm run test

lint: lint-backend lint-frontend ## Lint everything

lint-backend:
	cd $(BACKEND_DIR) && .venv/bin/ruff check . && .venv/bin/ruff format --check .

lint-frontend:
	cd $(FRONTEND_DIR) && npm run lint && npm run typecheck

format: ## Auto-format backend and frontend code
	cd $(BACKEND_DIR) && .venv/bin/ruff format . && .venv/bin/ruff check --fix .
	cd $(FRONTEND_DIR) && npm run format

# ---------- Docker ----------
docker-up: ## Build and start the full stack with Docker Compose
	docker compose up --build

docker-down: ## Stop the Docker Compose stack
	docker compose down

clean: ## Remove caches and build output
	rm -rf $(BACKEND_DIR)/.pytest_cache $(BACKEND_DIR)/.ruff_cache $(FRONTEND_DIR)/dist
	find . -name __pycache__ -type d -prune -exec rm -rf {} +
