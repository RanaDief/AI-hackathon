"""Deterministic mastery updates and explicit mastery criteria."""
from dataclasses import dataclass, field


@dataclass
class LearnerConceptState:
    score: float = 0.0
    correct_contexts: list[str] = field(default_factory=list)

    @property
    def mastered(self) -> bool:
        return self.score >= 0.80 and len(set(self.correct_contexts)) >= 2


def update_mastery(state: LearnerConceptState, *, correct: bool, after_help: bool = False, context: str = "") -> LearnerConceptState:
    delta = (0.15 if after_help else 0.25) if correct else -0.10
    state.score = max(0.0, min(1.0, state.score + delta))
    if correct and context and context not in state.correct_contexts:
        state.correct_contexts.append(context)
    return state
