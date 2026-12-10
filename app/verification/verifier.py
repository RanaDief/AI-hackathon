"""Application-level gate for generated learner-facing content."""
from dataclasses import dataclass
import re
from app.assessment.answer_checker import check_answer


@dataclass
class VerificationResult:
    status: str
    reasons: list[str]
    evidence_chunk_ids: list[str]


class ContentVerifier:
    def __init__(self, max_words_per_step=60, max_words_per_sentence=12):
        self.max_words_per_step, self.max_words_per_sentence = max_words_per_step, max_words_per_sentence

    @staticmethod
    def _tokens(text):
        return set(re.findall(r"[a-z0-9\u0600-\u06ff]+", text.casefold()))

    def verify(self, *, steps: list[str], evidence: list[dict], cited_chunk_ids: list[str], expected_answer: str | None = None, proposed_answer: str | None = None) -> VerificationResult:
        ids = {str(x["chunk_id"]) for x in evidence}
        reasons = []
        if not steps:
            reasons.append("empty_content")
        if not cited_chunk_ids or not set(cited_chunk_ids).issubset(ids):
            reasons.append("missing_or_unknown_evidence_ids")
        all_evidence = " ".join(str(x.get("text", "")) for x in evidence)
        evidence_terms = self._tokens(all_evidence)
        evidence_numbers=set(re.findall(r"[0-9٠-٩]+",all_evidence))
        for step in steps:
            words = re.findall(r"\S+", step)
            if len(words) > self.max_words_per_step:
                reasons.append("step_too_long")
            sentences = [s for s in re.split(r"[.!؟?。]+", step) if s.strip()]
            if any(len(re.findall(r"\S+", sentence)) > self.max_words_per_sentence for sentence in sentences):
                reasons.append("sentence_too_long")
            content_terms = self._tokens(step) - {"من", "في", "على", "إلى", "هو", "هي", "و", "the", "a", "of", "and", "is"}
            shared=content_terms & evidence_terms
            coverage=len(shared)/max(1,len(content_terms))
            if content_terms and (len(shared)<min(2,len(content_terms)) or coverage<0.55):
                reasons.append("unsupported_claim")
            step_numbers=set(re.findall(r"[0-9٠-٩]+",step))
            if step_numbers-evidence_numbers:
                reasons.append("unsupported_numeric_claim")
        if expected_answer is not None and proposed_answer is not None and not check_answer(proposed_answer, expected_answer):
            reasons.append("mathematical_error")
        if reasons:
            status = "REGENERATE" if any(r in reasons for r in ("unsupported_claim", "unsupported_numeric_claim", "step_too_long", "sentence_too_long")) else "ESCALATE"
        else:
            status = "PASS"
        return VerificationResult(status, sorted(set(reasons)), list(cited_chunk_ids))


def verified_or_fallback(generate, verifier: ContentVerifier, *, evidence: list[dict], chunk_ids: list[str], reviewed_static: list[str] | None = None, attempts: int = 2):
    """Return learner-visible steps only after PASS; at most two regenerations."""
    failures = []
    for _ in range(attempts + 1):
        try:
            steps = generate()
        except Exception as exc:
            failures.append(type(exc).__name__)
            continue
        result = verifier.verify(steps=steps, evidence=evidence, cited_chunk_ids=chunk_ids)
        if result.status == "PASS":
            return {"status": "PASS", "steps": steps, "verification": result}
    if reviewed_static:
        result = verifier.verify(steps=reviewed_static, evidence=evidence, cited_chunk_ids=chunk_ids)
        if result.status == "PASS":
            return {"status": "FALLBACK", "steps": reviewed_static, "verification": result}
    return {"status": "ESCALATE", "steps": [], "verification": result if not failures else {"status":"ESCALATE", "reasons":["provider_or_verification_failure", *failures]}}
