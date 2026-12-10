"""Bounded, explainable rule planner."""
from dataclasses import dataclass


ALLOWED_ACTIONS = {"reteach", "simplify", "revisit_prerequisite", "transfer_check", "advance", "escalate"}


@dataclass
class Plan:
    selected_action: str
    reason: str
    evidence: list[str]


def plan_next(*, mastery: float, correct: bool, misconception: str = "unknown", attempts: int = 0,
              consecutive_failures: int = 0, after_help: bool = False, prerequisite_ready: bool = True,
              mastered: bool = False, observation_ids=(), chunk_ids=(), max_attempts: int = 3) -> Plan:
    evidence = [*(f"observation:{x}" for x in observation_ids), *(f"chunk:{x}" for x in chunk_ids)]
    if attempts >= max_attempts or consecutive_failures >= max_attempts:
        action, reason = "escalate", f"Reached the {max_attempts}-attempt limit for this concept."
    elif not prerequisite_ready:
        action, reason = "revisit_prerequisite", "Prerequisite evidence is not yet secure."
    elif mastered:
        action, reason = "advance", f"Mastery is {mastery:.2f} with correct answers in distinct contexts."
    elif not correct and consecutive_failures >= 2:
        action, reason = "simplify", f"The learner has {consecutive_failures} consecutive errors; simplify one idea."
    elif not correct and misconception != "unknown":
        action, reason = "reteach", f"Targeted reteaching addresses the diagnosed misconception: {misconception}."
    elif correct and after_help:
        action, reason = "transfer_check", "The learner answered correctly after help; check transfer in a new context."
    elif correct:
        action, reason = "transfer_check", "Use a new context to confirm understanding."
    else:
        action, reason = "simplify", "Evidence is uncertain; use a shorter explanation and check again."
    return Plan(action, reason, evidence)
