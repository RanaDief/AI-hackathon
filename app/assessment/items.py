"""Small, educator-reviewable synthetic assessment bank."""
from pydantic import BaseModel, ConfigDict, Field


class AssessmentItem(BaseModel):
    model_config = ConfigDict(extra="forbid")
    item_id: str
    grade: int = 4
    subject: str
    lesson: str
    concept: str
    learning_objective: str
    difficulty: int = Field(ge=1, le=5)
    question: str
    question_type: str = "open_numeric"
    options: list[str] = []
    correct_answer: str
    explanation: str
    misconception_by_option: dict[str, str] = {}
    context: str
    review_status: str = "synthetic"


FRACTION_ITEMS = [
    AssessmentItem(item_id="frac_diag_01", subject="Mathematics", lesson="Fractions", concept="fraction_parts", learning_objective="Represent selected equal parts as a fraction", difficulty=1,
                  question="ما الكسر الذي يمثل ثلاثة أجزاء من أربعة أجزاء متساوية؟", correct_answer="3/4", explanation="البسط يبين الأجزاء المختارة والمقام يبين الأجزاء كلها.", context="shape", misconception_by_option={"4/3":"numerator_denominator_swap"}),
    AssessmentItem(item_id="frac_follow_01", subject="Mathematics", lesson="Fractions", concept="fraction_parts", learning_objective="Represent selected equal parts as a fraction", difficulty=1,
                  question="لدى سلمى ٦ قطع من ٨ قطع متساوية. ما الكسر؟", correct_answer="6/8", explanation="نكتب المختار أولًا ثم عدد الأجزاء كلها.", context="food", misconception_by_option={"8/6":"numerator_denominator_swap"}),
    AssessmentItem(item_id="frac_transfer_01", subject="Mathematics", lesson="Fractions", concept="fraction_parts", learning_objective="Transfer fraction representation to a new context", difficulty=2,
                  question="تلوّن لاعب ٢ مربعين من شبكة فيها ٥ مربعات متساوية. ما الكسر؟", correct_answer="2/5", explanation="البسط هو الملوّن، والمقام هو مجموع المربعات.", context="football_grid", misconception_by_option={"5/2":"numerator_denominator_swap"}),
    AssessmentItem(item_id="frac_transfer_02", subject="Mathematics", lesson="Fractions", concept="fraction_parts", learning_objective="Transfer fraction representation to a new context", difficulty=2,
                  question="اختار ياسر ٤ بطاقات من ٦ بطاقات متساوية. ما الكسر؟", correct_answer="4/6", explanation="اكتب عدد البطاقات المختارة فوق عدد البطاقات كلها.", context="cards", misconception_by_option={"6/4":"numerator_denominator_swap"}),
]


def items_for(subject: str, lesson: str):
    if subject.casefold() == "mathematics" and lesson.casefold() == "fractions":
        return list(FRACTION_ITEMS)
    # No Nile questions until evidence-based items are authored from reviewed source pages.
    return []


def next_transfer_item(current: AssessmentItem):
    """Select a same-concept item in a different context from the reviewed bank."""
    current_index=next((i for i,item in enumerate(FRACTION_ITEMS) if item.item_id==current.item_id),-1)
    return next((candidate for candidate in FRACTION_ITEMS[current_index+1:]
        if candidate.concept == current.concept and candidate.context != current.context),None)
