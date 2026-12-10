import pytest
from app.assessment.answer_checker import check_answer, is_numeric_answer
from app.assessment.items import FRACTION_ITEMS, items_for, next_transfer_item
from app.assessment.misconception import diagnose_choice, diagnose_open
from app.llm.provider import Diagnosis, MockLLMProvider
from app.student.student_model import LearnerConceptState, update_mastery


@pytest.mark.parametrize("answer,expected", [("3/4","3/4"),("6/8","3/4"),("0.75","3/4"),("3/4+1/4","1"),("٣/٤","3/4")])
def test_fraction_equivalence(answer, expected):
    assert check_answer(answer, expected)


@pytest.mark.parametrize("answer,expected", [("4/3","3/4"),("2/3","3/4"),("abc","abc"),("__import__('os')","1")])
def test_fraction_incorrect_or_unsafe(answer, expected):
    assert not check_answer(answer, expected)


def test_numeric_input_guard_rejects_free_text_and_accepts_arabic_digits():
    assert is_numeric_answer("٣/٤")
    assert not is_numeric_answer("my name is Sara 3/4")
    assert not is_numeric_answer("person@example.com")


def test_choice_misconception_uses_item_bank():
    result = diagnose_choice(FRACTION_ITEMS[0], "4/3")
    assert result.misconception_label == "numerator_denominator_swap"
    assert diagnose_choice(FRACTION_ITEMS[0], "1/2").misconception_label == "unknown"


def test_mock_open_diagnosis_abstains():
    result = diagnose_open(MockLLMProvider(), question="q", response="hmm", labels=["swap"])
    assert result.misconception_label == "unknown" and result.abstained


def test_fraction_item_bank_is_explicitly_synthetic_and_transfer_contexts_differ():
    items = items_for("Mathematics", "Fractions")
    assert len(items) >= 3
    assert all(i.review_status == "synthetic" for i in items)
    assert len({i.context for i in items}) >= 3
    assert items_for("Social Studies", "Nile") == []
    assert next_transfer_item(items[0]).context != items[0].context
    assert next_transfer_item(items[-1]) is None


def test_mastery_rules_exact_and_context_sensitive():
    state = LearnerConceptState()
    update_mastery(state, correct=True, context="shape")
    assert state.score == 0.25 and not state.mastered
    update_mastery(state, correct=True, after_help=True, context="food")
    assert state.score == pytest.approx(0.40) and not state.mastered
    state.score = 0.80
    state.correct_contexts = ["shape"]
    assert not state.mastered
    update_mastery(state, correct=True, context="food")
    assert state.score == 1 and state.mastered
    update_mastery(state, correct=False)
    assert state.score == pytest.approx(0.90)


def test_mastery_clamps_at_zero():
    state = LearnerConceptState()
    update_mastery(state, correct=False)
    assert state.score == 0
