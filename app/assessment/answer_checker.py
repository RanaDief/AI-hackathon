"""Deterministic objective answer checking; expressions are restricted to arithmetic."""
import re
import sympy

_SAFE_ARITHMETIC = re.compile(r"^[0-9\s.,/()+*\-−×÷^]+$")


def _normalise(value: str) -> str:
    return value.translate(str.maketrans("٠١٢٣٤٥٦٧٨٩٫", "0123456789." )).replace("−", "-").replace("×", "*").replace("÷", "/").replace(",", "")


def _expression(value: str):
    value = _normalise(str(value).strip())
    if not value or not _SAFE_ARITHMETIC.fullmatch(value):
        raise ValueError("Answer must contain only numeric arithmetic.")
    # The character allowlist excludes names, attribute access, and function calls.
    return sympy.sympify(value, evaluate=True)


def is_numeric_answer(value: str) -> bool:
    """Whether a response is a bounded-format numeric expression (no free text)."""
    normalized=_normalise(str(value).strip())
    return len(normalized)<=40 and bool(normalized) and bool(_SAFE_ARITHMETIC.fullmatch(normalized))


def check_answer(response: str, expected: str) -> bool:
    try:
        actual, target = _expression(response), _expression(expected)
        difference = sympy.simplify(actual-target)
        return bool(difference == 0 or difference.is_zero is True)
    except (ValueError, TypeError, SyntaxError, sympy.SympifyError, ZeroDivisionError):
        return False
