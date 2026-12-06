#!/usr/bin/env bash
# Creates the backend Python virtualenv and installs all dependencies.
# Usage: ./scripts/setup_ai_environment.sh
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
PYTHON_BIN="${PYTHON_BIN:-python3}"

echo "==> Using $($PYTHON_BIN --version)"
cd "$BACKEND_DIR"

if [[ ! -d .venv ]]; then
  echo "==> Creating virtualenv in backend/.venv"
  "$PYTHON_BIN" -m venv .venv
fi

echo "==> Installing backend dependencies"
.venv/bin/pip install --quiet --upgrade pip
.venv/bin/pip install --quiet -e ".[dev]"

if [[ ! -f .env ]]; then
  cp .env.example .env
  echo "==> Created backend/.env from .env.example (fill in your credentials)"
fi

echo "==> Done. Start the API with: make dev-backend"
