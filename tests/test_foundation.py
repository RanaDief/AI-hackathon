import pytest
from app.config.settings import Settings
from app.llm.factory import get_provider
from app.llm.provider import MockLLMProvider, ProviderError
from app.privacy import contains_obvious_personal_data
from app.student.database import StudentDatabase


def test_settings_default_is_mock(monkeypatch):
    monkeypatch.delenv("LLM_PROVIDER", raising=False)
    assert Settings.from_env().llm_provider == "mock"


def test_provider_factory_offline_default():
    assert isinstance(get_provider(Settings()), MockLLMProvider)


def test_mock_requires_grounding():
    with pytest.raises(ProviderError):
        MockLLMProvider().generate_explanation(concept="fraction", misconception="swap", evidence=[])


def test_student_consent_and_cascade_delete():
    db = StudentDatabase()
    sid = db.create_student("Learner", interests=["animals"])
    assert db.get_student(sid)["nickname"] == "Learner"
    oid = db.record_observation(sid,"item1","3/4",True,context="pizza")
    assert oid.startswith("obs_")
    assert len(db.observations(sid)) == 1
    assert db.delete_student(sid)
    assert db.get_student(sid) is None


def test_save_disabled_does_not_persist():
    db = StudentDatabase()
    sid = db.create_student("Ephemeral", save_progress=False)
    assert db.get_student(sid) is None
    assert db.record_observation(sid,"i","answer",False) == "ephemeral"


def test_web_session_and_progress_survive_database_reopen(tmp_path):
    path=str(tmp_path / "hodhod.sqlite3")
    db=StudentDatabase(path)
    session=db.get_or_create_web_session("opaque-random-session-token")
    sid=session["student_id"]
    db.update_web_session("opaque-random-session-token",current_item_id="frac_diag_01",attempt_number=2)
    db.record_observation(sid,"frac_diag_01","4/3",False,"numerator_denominator_swap","shape",attempt_number=2,time_taken_ms=1240,concept="fraction_parts")
    db.apply_learning_observation(sid,"fraction_parts",correct=False,after_help=False,context="shape")

    reopened=StudentDatabase(path)
    restored=reopened.web_session("opaque-random-session-token")
    assert restored["student_id"] == sid
    assert restored["current_item_id"] == "frac_diag_01" and restored["attempt_number"] == 2
    assert reopened.observations(sid)[0]["time_taken_ms"] == 1240
    assert reopened.misconceptions(sid,"fraction_parts")[0]["count"] == 1
    assert reopened.learning_state(sid,"fraction_parts")["score"] == 0.0


def test_pii_guard_catches_email_and_phone():
    assert contains_obvious_personal_data("name@example.com")
    assert contains_obvious_personal_data("call 01012345678")
    assert not contains_obvious_personal_data("3/4")
