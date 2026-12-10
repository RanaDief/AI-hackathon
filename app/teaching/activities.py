"""Typed activity templates; no generated executable UI code."""
from typing import Literal
from fractions import Fraction
from pydantic import BaseModel, ConfigDict, Field


class PizzaFraction(BaseModel):
    model_config = ConfigDict(extra="forbid")
    template: Literal["pizza_fraction"] = "pizza_fraction"
    slices: int = Field(ge=2, le=12)
    selected_slices: int = Field(ge=0, le=12)
    target_fraction: str
    instruction: str
    feedback: str
    evidence_chunk_ids: list[str] = Field(min_length=1)

    def valid_target(self):
        return self.selected_slices <= self.slices and self.target_fraction == f"{self.selected_slices}/{self.slices}"


class EqualPartsSorter(BaseModel):
    model_config = ConfigDict(extra="forbid")
    template: Literal["equal_parts_sorter"] = "equal_parts_sorter"
    shapes: list[dict] = Field(min_length=2)
    correct_selection: list[str] = Field(min_length=1)
    instruction: str
    evidence_chunk_ids: list[str] = Field(min_length=1)


class FractionComparison(BaseModel):
    model_config = ConfigDict(extra="forbid")
    template: Literal["fraction_comparison"] = "fraction_comparison"
    fractions: list[str] = Field(min_length=2, max_length=2)
    correct_choice: Literal["first", "second", "equal"]
    instruction: str
    feedback: str
    evidence_chunk_ids: list[str] = Field(min_length=1)


def activity_for_misconception(misconception: str, *, evidence_chunk_ids: list[str], context: str = ""):
    if not evidence_chunk_ids:
        raise ValueError("Activities require curriculum evidence.")
    if misconception == "numerator_denominator_swap":
        return PizzaFraction(slices=4, selected_slices=3, target_fraction="3/4", instruction="اختر الأجزاء المظللة.",
                             feedback="ابدأ بعدّ الأجزاء المختارة.", evidence_chunk_ids=evidence_chunk_ids)
    if misconception == "unequal_parts_equal":
        return EqualPartsSorter(shapes=[{"id":"shape_a","partitions":4,"equal":True},{"id":"shape_b","partitions":3,"equal":False}],
                                correct_selection=["shape_a"], instruction="اختر الشكل المقسّم إلى أجزاء متساوية.", evidence_chunk_ids=evidence_chunk_ids)
    if misconception == "fraction_comparison":
        return FractionComparison(fractions=["1/2","1/4"], correct_choice="first", instruction="قارن الكسرين.",
                                  feedback="تأمل حجم الجزء من الكل.", evidence_chunk_ids=evidence_chunk_ids)
    raise ValueError(f"No reviewed activity template is mapped for misconception: {misconception}")


def validate_activity(activity) -> bool:
    """Recompute fixed activity answers before presentation; rejects unknown schemas."""
    if isinstance(activity,PizzaFraction):
        try:
            return activity.valid_target() and Fraction(activity.target_fraction)==Fraction(activity.selected_slices,activity.slices)
        except (ValueError,ZeroDivisionError):
            return False
    if isinstance(activity,FractionComparison):
        try:
            first,second=(Fraction(value) for value in activity.fractions)
        except (ValueError,ZeroDivisionError):
            return False
        actual="equal" if first==second else "first" if first>second else "second"
        return actual==activity.correct_choice
    if isinstance(activity,EqualPartsSorter):
        ids={str(shape.get("id")) for shape in activity.shapes if shape.get("equal") is True}
        return ids==set(activity.correct_selection) and all(shape.get("partitions",0)>0 for shape in activity.shapes)
    return False
