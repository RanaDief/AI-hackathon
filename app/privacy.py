"""Small PII guard for text that could otherwise be sent to an LLM."""
import re

_PII_PATTERNS=(
    re.compile(r"\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b"),
    re.compile(r"(?:https?://|www\.)\S+",re.I),
    re.compile(r"(?<!\w)(?:\+?\d[\d\s().-]{6,}\d)(?!\w)"),
)


def contains_obvious_personal_data(value: str) -> bool:
    return any(pattern.search(value) for pattern in _PII_PATTERNS)
