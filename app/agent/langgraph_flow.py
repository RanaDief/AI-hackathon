"""Explicit LangGraph implementation of the one-observation learning cycle."""
from datetime import datetime, timezone
import logging
from typing import Any, TypedDict
from uuid import uuid4

from app.assessment.answer_checker import check_answer
from app.assessment.items import next_transfer_item
from app.assessment.misconception import diagnose_choice, diagnose_open
from app.agent.planner import plan_next
from app.config.settings import settings
from app.student.student_model import LearnerConceptState
from app.teaching.activities import activity_for_misconception, validate_activity
from app.teaching.explanation import teach

logger=logging.getLogger(__name__)


class LearningState(TypedDict, total=False):
    student_id: str
    item: Any
    response: str
    retriever: Any
    provider: Any
    db: Any
    attempts: int
    consecutive_failures: int
    after_help: bool
    attempt_number: int
    time_taken_ms: int
    max_attempts: int
    run_id: str
    retrieval: Any
    correct: bool
    diagnosis: Any
    misconception: str
    observation_id: str
    learner_progress: dict
    plan: Any
    next_assessment_item: Any
    learner_content: Any
    activity: Any
    result: dict


def build_learning_graph():
    """Build and compile an actual LangGraph StateGraph; no emulated graph path."""
    try:
        from langgraph.graph import END, START, StateGraph
    except ImportError as exc:
        raise RuntimeError("LangGraph is required. Install project requirements to run the agent graph.") from exc

    def observe(state: LearningState):
        return {"run_id":"run_"+uuid4().hex[:12]}

    def retrieve(state: LearningState):
        item=state["item"]
        result=state["retriever"].search(grade=item.grade,subject=item.subject,lesson=item.lesson,
            concept=item.concept,query=item.question,top_k=3)
        return {"retrieval":result}

    def route_retrieval(state: LearningState):
        return "assess" if state["retrieval"].status=="GROUNDED" else "withhold"

    def assess(state: LearningState):
        item=state["item"]; response=state["response"]
        correct=check_answer(response,item.correct_answer)
        diagnosis=None
        if not correct:
            if response in item.misconception_by_option:
                diagnosis=diagnose_choice(item,response)
            elif item.question_type=="open_text":
                diagnosis=diagnose_open(state["provider"],question=item.question,response=response,
                    labels=sorted(set(item.misconception_by_option.values())))
        return {"correct":correct,"diagnosis":diagnosis,
                "misconception":diagnosis.misconception_label if diagnosis else "unknown"}

    def persist(state: LearningState):
        item=state["item"]
        from app.privacy import contains_obvious_personal_data
        stored="[redacted]" if contains_obvious_personal_data(state["response"]) else state["response"]
        oid=state["db"].record_observation(state["student_id"],item.item_id,stored,state["correct"],
            state["misconception"],item.context,attempt_number=state.get("attempt_number",1),
            time_taken_ms=state.get("time_taken_ms",0),concept=item.concept)
        progress=state["db"].apply_learning_observation(state["student_id"],item.concept,correct=state["correct"],
            after_help=state.get("after_help",False),context=item.context)
        return {"observation_id":oid,"learner_progress":progress}

    def plan(state: LearningState):
        p=state["learner_progress"]; retrieval=state["retrieval"]
        fails=max(state.get("attempts",0)+int(not state["correct"]),p["failed_attempts"])
        consecutive=max(state.get("consecutive_failures",0)+int(not state["correct"]),p["consecutive_failures"])
        learner=LearnerConceptState(p["score"],p["correct_contexts"])
        ids=[x["chunk_id"] for x in retrieval.results]
        decision=plan_next(mastery=p["score"],correct=state["correct"],misconception=state["misconception"],
            attempts=fails,consecutive_failures=consecutive,after_help=state.get("after_help",False),
            mastered=learner.mastered,observation_ids=[] if state["observation_id"]=="ephemeral" else [state["observation_id"]],chunk_ids=ids,
            max_attempts=state.get("max_attempts",settings.max_attempts))
        next_item=next_transfer_item(state["item"]) if decision.selected_action in {"transfer_check","reteach","simplify"} else None
        return {"plan":decision,"next_assessment_item":next_item}

    def teach_verify(state: LearningState):
        decision=state["plan"]; results=state["retrieval"].results; item=state["item"]
        content=None; activity=None
        if decision.selected_action in {"reteach","simplify","transfer_check"}:
            content=teach(provider=state["provider"],concept=item.concept,misconception=state["misconception"],
                evidence=results,simplified=decision.selected_action=="simplify")
            if content["status"]=="ESCALATE":
                state["db"].add_review(state["student_id"],item.concept,"Generated content failed verification",[x["chunk_id"] for x in results])
            elif state["misconception"]!="unknown" and decision.selected_action=="reteach":
                try:
                    activity=activity_for_misconception(state["misconception"],evidence_chunk_ids=[x["chunk_id"] for x in results])
                    if not validate_activity(activity):
                        raise ValueError("Activity answer failed deterministic verification")
                except ValueError: activity=None
        elif decision.selected_action=="escalate":
            state["db"].add_review(state["student_id"],item.concept,decision.reason,[x["chunk_id"] for x in results])
        return {"learner_content":content,"activity":activity}

    def withhold(state: LearningState):
        retrieval=state["retrieval"]
        state["db"].add_review(state["student_id"],state["item"].concept,"No curriculum evidence cleared the retrieval threshold",[])
        return {"result":{"run_id":state["run_id"],"status":"NO_GROUNDING","learner_content":None,
            "escalation_status":"awaiting_curriculum","timestamp":datetime.now(timezone.utc).isoformat()}}

    def finish(state: LearningState):
        item=state["item"]; plan=state["plan"]; retrieval=state["retrieval"]
        ids=[x["chunk_id"] for x in retrieval.results]
        content=state.get("learner_content")
        logger.info("learning_step",extra={"run_id":state["run_id"],"student_id":state["student_id"],
            "concept":item.concept,"selected_action":plan.selected_action,"reason":plan.reason,
            "evidence_chunk_ids":ids,"observation_id":state["observation_id"],"provider":state["provider"].name,
            "model_id":state["provider"].model_id,"verification_status":(content or {}).get("status"),
            "prompt_version":"teaching-v1","orchestrator":"langgraph"})
        return {"result":{"run_id":state["run_id"],"orchestrator":"langgraph","status":"COMPLETE","correct":state["correct"],
            "diagnosis":state["diagnosis"].model_dump() if state.get("diagnosis") else None,
            "observation_id":state["observation_id"],"selected_action":plan.selected_action,"reason":plan.reason,
            "evidence":plan.evidence,"evidence_chunk_ids":ids,
            "activity":state["activity"].model_dump() if state.get("activity") else None,
            "next_assessment_item":state["next_assessment_item"].model_dump() if state.get("next_assessment_item") else None,
            "learner_content":content,"escalation_status":"open" if plan.selected_action=="escalate" else None,
            "timestamp":datetime.now(timezone.utc).isoformat()}}

    graph=StateGraph(LearningState)
    graph.add_node("observe",observe); graph.add_node("retrieve",retrieve); graph.add_node("assess",assess)
    graph.add_node("persist",persist); graph.add_node("plan",plan); graph.add_node("teach_verify",teach_verify)
    graph.add_node("withhold",withhold); graph.add_node("finish",finish)
    graph.add_edge(START,"observe"); graph.add_edge("observe","retrieve")
    graph.add_conditional_edges("retrieve",route_retrieval,{"assess":"assess","withhold":"withhold"})
    graph.add_edge("assess","persist"); graph.add_edge("persist","plan"); graph.add_edge("plan","teach_verify")
    graph.add_edge("teach_verify","finish"); graph.add_edge("withhold",END); graph.add_edge("finish",END)
    return graph.compile()


def run_langgraph_step(**kwargs):
    graph=build_learning_graph()
    initial={"student_id":kwargs["student_id"],"item":kwargs["item"],"response":kwargs["response"],
        "retriever":kwargs["retriever"],"provider":kwargs["provider"],"db":kwargs["db"],
        "attempts":kwargs.get("attempts",0),"consecutive_failures":kwargs.get("consecutive_failures",0),
        "after_help":kwargs.get("after_help",False),"attempt_number":kwargs.get("attempt_number",1),
        "time_taken_ms":kwargs.get("time_taken_ms",0)}
    initial["max_attempts"]=kwargs.get("max_attempts",settings.max_attempts)
    return graph.invoke(initial)["result"]
