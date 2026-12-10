"""Small, dataset-driven evaluation utilities; never substitutes for reviewed labels."""
from __future__ import annotations

from collections import defaultdict
from statistics import mean
from typing import Any, Iterable


def evaluate_records(records: Iterable[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    """Aggregate labeled JSONL rows into metrics with explicit sample counts.

    Supported `metric` values: curriculum_support, classification_accuracy,
    adaptation_agreement, retrieval_recall_at_5, latency_ms, learning_outcome.
    Missing fields and malformed rows are excluded from that metric's denominator.
    """
    buckets: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for row in records:
        metric = row.get("metric")
        if metric in {"curriculum_support", "classification_accuracy", "adaptation_agreement",
                      "retrieval_recall_at_5", "latency_ms", "learning_outcome"}:
            buckets[metric].append(row)

    result: dict[str, dict[str, Any]] = {}
    for metric in ("curriculum_support", "classification_accuracy", "adaptation_agreement",
                   "retrieval_recall_at_5", "latency_ms", "learning_outcome"):
        rows = buckets[metric]
        values: list[float] = []
        for row in rows:
            try:
                if metric == "curriculum_support":
                    values.append(float(bool(row["claim_supported"])))
                elif metric == "classification_accuracy":
                    values.append(float(row["expected_label"] == row["predicted_label"]))
                elif metric == "adaptation_agreement":
                    values.append(float(row["expected_action"] == row["chosen_action"]))
                elif metric == "retrieval_recall_at_5":
                    expected = set(row["expected_chunk_ids"])
                    retrieved = set(row["retrieved_chunk_ids"][:5])
                    if expected:
                        values.append(len(expected & retrieved) / len(expected))
                elif metric == "latency_ms":
                    latency = float(row["latency_ms"])
                    if latency >= 0:
                        values.append(latency)
                else:
                    values.append(float(row["post_score"]) - float(row["pre_score"]))
            except (KeyError, TypeError, ValueError):
                continue
        result[metric] = ({"status": "MEASURED", "sample_size": len(values),
                           "mean": round(mean(values), 4)} if values else
                          {"status": "NOT_MEASURED", "sample_size": 0, "mean": None})
    return result
