from app.llm.provider import Diagnosis, LLMProvider
from app.privacy import contains_obvious_personal_data


def diagnose_choice(item, selected: str) -> Diagnosis:
    if selected == item.correct_answer:
        return Diagnosis(misconception_label="none", confidence=1.0, evidence="answer_key", explanation="", abstained=False)
    label = item.misconception_by_option.get(selected, "unknown")
    return Diagnosis(misconception_label=label, confidence=1.0 if label != "unknown" else 0.0,
                     evidence=f"selected_option:{selected}", explanation="", abstained=label == "unknown")


def diagnose_open(provider: LLMProvider, *, question: str, response: str, labels: list[str], threshold: float = 0.65) -> Diagnosis:
    if contains_obvious_personal_data(response):
        return Diagnosis(evidence="input_withheld_for_privacy")
    result = provider.classify_open_response(question=question, response=response, misconception_labels=labels)
    if result.confidence < threshold or result.misconception_label not in labels:
        return Diagnosis(evidence=result.evidence, explanation=result.explanation)
    return result
