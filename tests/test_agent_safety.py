from app.agent.graph import run_learning_step
from app.agent.planner import plan_next
from app.assessment.items import FRACTION_ITEMS
from app.curriculum.embeddings import TestHashEmbedder
from app.curriculum.models import CurriculumChunk
from app.curriculum.retrieval import CurriculumRetriever
from app.llm.provider import MockLLMProvider
from app.student.database import StudentDatabase
from app.teaching.activities import PizzaFraction, activity_for_misconception, validate_activity
from app.verification.verifier import ContentVerifier, verified_or_fallback


def test_planner_covers_actions_and_three_attempt_stop():
    assert plan_next(mastery=.2,correct=False,misconception="swap").selected_action == "reteach"
    assert plan_next(mastery=.2,correct=False,consecutive_failures=2).selected_action == "simplify"
    assert plan_next(mastery=.5,correct=True,after_help=True).selected_action == "transfer_check"
    assert plan_next(mastery=.9,correct=True,mastered=True).selected_action == "advance"
    assert plan_next(mastery=.2,correct=False,prerequisite_ready=False).selected_action == "revisit_prerequisite"
    assert plan_next(mastery=.2,correct=False,attempts=3).selected_action == "escalate"


def test_activity_is_schema_valid_and_cited():
    activity = activity_for_misconception("numerator_denominator_swap",evidence_chunk_ids=["c1"])
    assert isinstance(activity,PizzaFraction) and activity.valid_target()
    assert validate_activity(activity)
    assert activity.evidence_chunk_ids == ["c1"]
    activity.target_fraction="4/3"
    assert not validate_activity(activity)


def test_verification_blocks_unsupported_and_fallback_is_bounded():
    verifier = ContentVerifier()
    evidence = [{"chunk_id":"c1","text":"البسط يمثل الأجزاء المختارة والمقام يمثل الأجزاء كلها"}]
    result = verifier.verify(steps=["تعيش الدلافين في النهر."],evidence=evidence,cited_chunk_ids=["c1"])
    assert result.status == "REGENERATE"
    attempts = {"n":0}
    def bad():
        attempts["n"] += 1
        return ["هذه معلومة بعيدة عن الدليل."]
    result = verified_or_fallback(bad,verifier,evidence=evidence,chunk_ids=["c1"],attempts=2)
    assert result["status"] == "ESCALATE" and result["steps"] == [] and attempts["n"] == 3


def test_verifier_does_not_accept_a_single_shared_word_or_new_number():
    verifier=ContentVerifier()
    evidence=[{"chunk_id":"c1","text":"النيل يروي الأرض ويعين الزراعة."}]
    single=verifier.verify(steps=["النيل يضم أسماكًا كثيرة."],evidence=evidence,cited_chunk_ids=["c1"])
    numeric=verifier.verify(steps=["العدد ٩ يساعدنا على التعلّم."],evidence=evidence,cited_chunk_ids=["c1"])
    assert single.status!="PASS" and "unsupported_claim" in single.reasons
    assert numeric.status!="PASS" and "unsupported_numeric_claim" in numeric.reasons


def test_fractions_step_to_verified_content_and_persistence():
    item = FRACTION_ITEMS[0]
    chunk = CurriculumChunk(chunk_id="synthetic:fractions:1",grade=4,subject="Mathematics",lesson="Fractions",
        concept=item.concept,learning_objective=item.learning_objective,textbook_title="Synthetic fixture",textbook_edition="test-only",
        page_number=1,source_file="synthetic://fractions",review_status="synthetic",
        text="البسط يمثل الأجزاء المختارة. ويمثل المقام الأجزاء المتساوية كلها.")
    retriever = CurriculumRetriever([chunk],TestHashEmbedder(),threshold=.01)
    db = StudentDatabase()
    sid = db.create_student("Learner")
    result = run_learning_step(student_id=sid,item=item,response="4/3",retriever=retriever,
                               provider=MockLLMProvider(),db=db)
    assert result["status"] == "COMPLETE"
    assert result["orchestrator"] in {"langgraph","python_fallback"}
    assert not result["correct"]
    assert result["diagnosis"]["misconception_label"] == "numerator_denominator_swap"
    assert result["selected_action"] == "reteach"
    assert result["learner_content"]["status"] == "PASS"
    assert result["learner_content"]["steps"]
    assert result["activity"]["evidence_chunk_ids"] == [chunk.chunk_id]
    assert result["next_assessment_item"]["item_id"] == "frac_follow_01"
    assert len(db.observations(sid)) == 1


def test_three_attempts_escalate_without_presenting_content():
    item=FRACTION_ITEMS[0]
    chunk=CurriculumChunk(chunk_id="c",grade=4,subject="Mathematics",lesson="Fractions",concept="fraction_parts",learning_objective="fractions",
      textbook_title="fixture",textbook_edition="test",page_number=1,source_file="synthetic://x",review_status="synthetic",
      text="البسط يمثل الأجزاء المختارة ويمثل المقام الأجزاء المتساوية كلها")
    db=StudentDatabase(); sid=db.create_student("Learner")
    result=run_learning_step(student_id=sid,item=item,response="4/3",retriever=CurriculumRetriever([chunk],TestHashEmbedder(),threshold=.01),
      provider=MockLLMProvider(),db=db,attempts=2,consecutive_failures=2)
    assert result["selected_action"] == "escalate"
    assert result["learner_content"] is None
    assert result["escalation_status"] == "open"


def test_attempt_limit_persists_across_independent_workflow_calls():
    item=FRACTION_ITEMS[0]
    chunk=CurriculumChunk(chunk_id="persist",grade=4,subject="Mathematics",lesson="Fractions",concept="fraction_parts",learning_objective="fractions",
      textbook_title="fixture",textbook_edition="test",page_number=1,source_file="synthetic://x",review_status="synthetic",
      text="البسط يمثل الأجزاء المختارة ويمثل المقام الأجزاء المتساوية كلها")
    db=StudentDatabase(); sid=db.create_student("Learner")
    retriever=CurriculumRetriever([chunk],TestHashEmbedder(),threshold=.01)
    actions=[run_learning_step(student_id=sid,item=item,response="4/3",retriever=retriever,
      provider=MockLLMProvider(),db=db)["selected_action"] for _ in range(3)]
    assert actions[-1] == "escalate"
    assert db.learning_state(sid,item.concept)["failed_attempts"] == 3


def test_langgraph_state_graph_when_dependency_is_installed():
    import pytest
    pytest.importorskip("langgraph")
    from app.agent.langgraph_flow import build_learning_graph
    graph=build_learning_graph()
    node_names=set(graph.get_graph().nodes)
    assert {"observe","retrieve","assess","persist","plan","teach_verify","finish","withhold"} <= node_names
