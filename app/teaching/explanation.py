"""Grounded explanation workflow. Returned content must pass the verifier gate."""
from app.llm.provider import LLMProvider
from app.verification.verifier import ContentVerifier, verified_or_fallback


def teach(*, provider: LLMProvider, concept: str, misconception: str, evidence: list[dict], simplified=False, reviewed_static=None):
    if not evidence:
        return {"status": "ESCALATE", "steps": [], "verification": None}
    chunk_ids = [str(e["chunk_id"]) for e in evidence]
    def generate():
        text = provider.generate_explanation(concept=concept, misconception=misconception,
                                             evidence=[e["text"] for e in evidence], simplified=simplified)
        return [part.strip() for part in text.splitlines() if part.strip()]
    return verified_or_fallback(generate, ContentVerifier(), evidence=evidence, chunk_ids=chunk_ids,
                                reviewed_static=reviewed_static, attempts=2)
