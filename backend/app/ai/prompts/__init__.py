"""System prompts live as Markdown files next to this module.

Add `my_prompt.md` here and load it with `load_prompt("my_prompt")`.
Use `{placeholders}` and pass values as keyword arguments.
"""

from functools import cache
from pathlib import Path

from app.core.exceptions import NotFoundError

PROMPTS_DIR = Path(__file__).parent


@cache
def _read_prompt(name: str) -> str:
    path = PROMPTS_DIR / f"{name}.md"
    if not path.is_file():
        raise NotFoundError(f"Prompt '{name}' not found.")
    return path.read_text(encoding="utf-8").strip()


def load_prompt(name: str, **variables: str) -> str:
    template = _read_prompt(name)
    return template.format(**variables) if variables else template


def list_prompts() -> list[str]:
    return sorted(path.stem for path in PROMPTS_DIR.glob("*.md"))
