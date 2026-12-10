"""Single-step bounded learning workflow (deterministic orchestration)."""
from datetime import datetime, timezone
import logging
from uuid import uuid4
from app.assessment.answer_checker import check_answer
from app.assessment.items import next_transfer_item
from app.assessment.misconception import diagnose_choice, diagnose_open
from app.agent.planner import plan_next
from app.config.settings import settings
from app.privacy import contains_obvious_personal_data
from app.student.student_model import LearnerConceptState, update_mastery
from app.teaching.activities import activity_for_misconception, validate_activity
from app.teaching.explanation import teach

logger = logging.getLogger(__name__)


def run_learning_step(*, student_id: str, item, response: str, retriever, provider, db,
                      mastery=0.0, attempts=0, consecutive_failures=0, after_help=False,
                      attempt_number=1, time_taken_ms=0, max_attempts=None):
    max_attempts=max_attempts or settings.max_attempts
    try:
        import langgraph.graph  # noqa: F401
    except ImportError:
        logger.warning("LangGraph unavailable; using bounded Python workflow fallback")
    else:
        from app.agent.langgraph_flow import run_langgraph_step
        return run_langgraph_step(student_id=student_id,item=item,response=response,retriever=retriever,
            provider=provider,db=db,mastery=mastery,attempts=attempts,
            consecutive_failures=consecutive_failures,after_help=after_help,
            attempt_number=attempt_number,time_taken_ms=time_taken_ms,max_attempts=max_attempts)
    run_id = "run_" + uuid4().hex[:12]
    retrieval = retriever.search(grade=item.grade, subject=item.subject, lesson=item.lesson,
                                 concept=item.concept, query=item.question, top_k=3)
    if retrieval.status != "GROUNDED":
        return {"run_id":run_id,"status":"NO_GROUNDING","learner_content":None,
                "escalation_status":"awaiting_curriculum","timestamp":datetime.now(timezone.utc).isoformat()}
    correct = check_answer(response, item.correct_answer)
    diagnosis = None
    if not correct:
        if response in item.misconception_by_option:
            diagnosis = diagnose_choice(item, response)
        elif item.question_type == "open_text":
            diagnosis = diagnose_open(provider,question=item.question,response=response,
                                      labels=sorted(set(item.misconception_by_option.values())))
        else:
            diagnosis = None
    label = diagnosis.misconception_label if diagnosis else "unknown"
    stored_response="[redacted]" if contains_obvious_personal_data(response) else response
    oid = db.record_observation(student_id,item.item_id,stored_response,correct,label,item.context,
                                attempt_number=attempt_number,time_taken_ms=time_taken_ms,concept=item.concept)
    saved_state = db.apply_learning_observation(student_id,item.concept,correct=correct,after_help=after_help,context=item.context)
    learner_state = LearnerConceptState(saved_state["score"],saved_state["correct_contexts"])
    evidence_ids = [x["chunk_id"] for x in retrieval.results]
    effective_failures = max(attempts + int(not correct), saved_state["failed_attempts"])
    effective_consecutive = max(consecutive_failures + int(not correct), saved_state["consecutive_failures"])
    plan = plan_next(mastery=saved_state["score"],correct=correct,misconception=label,attempts=effective_failures,
                     consecutive_failures=effective_consecutive,after_help=after_help,
                     mastered=learner_state.mastered,
                     max_attempts=max_attempts,
                     observation_ids=[] if oid == "ephemeral" else [oid],chunk_ids=evidence_ids)
    learner_content = None
    activity = None
    if plan.selected_action in {"reteach", "simplify", "transfer_check"}:
        learner_content = teach(provider=provider,concept=item.concept,misconception=label,
                                evidence=retrieval.results,simplified=plan.selected_action == "simplify")
        if learner_content["status"] == "ESCALATE":
            db.add_review(student_id,item.concept,"Generated content failed verification",evidence_ids)
        elif label != "unknown" and plan.selected_action == "reteach":
            try:
                activity = activity_for_misconception(label,evidence_chunk_ids=evidence_ids)
                if not validate_activity(activity):
                    raise ValueError("Activity answer failed deterministic verification")
            except ValueError:
                activity = None
    elif plan.selected_action == "escalate":
        db.add_review(student_id,item.concept,plan.reason,evidence_ids)
    logger.info("learning_step",extra={"run_id":run_id,"student_id":student_id,"concept":item.concept,
        "selected_action":plan.selected_action,"evidence_chunk_ids":evidence_ids,"provider":provider.name,
        "model_id":provider.model_id,"verification_status":(learner_content or {}).get("status"),
        "prompt_version":"teaching-v1"})
    following=next_transfer_item(item) if plan.selected_action in {"transfer_check","reteach","simplify"} else None
    return {"run_id":run_id,"orchestrator":"python_fallback","status":"COMPLETE","correct":correct,"diagnosis":diagnosis.model_dump() if diagnosis else None,
            "observation_id":oid,"selected_action":plan.selected_action,"reason":plan.reason,"evidence":plan.evidence,
            "evidence_chunk_ids":evidence_ids,"activity":activity.model_dump() if activity else None,
            "learner_content":learner_content,"next_assessment_item":following.model_dump() if following else None,
            "escalation_status":"open" if plan.selected_action=="escalate" else None,
            "timestamp":datetime.now(timezone.utc).isoformat()}
