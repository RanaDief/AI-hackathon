from app.evaluation import evaluate_records


def test_evaluation_reports_samples_and_never_invents_empty_metrics():
    report = evaluate_records([
        {"metric": "classification_accuracy", "expected_label": "swap", "predicted_label": "swap"},
        {"metric": "retrieval_recall_at_5", "expected_chunk_ids": ["a", "b"], "retrieved_chunk_ids": ["a"]},
        {"metric": "latency_ms", "latency_ms": 500},
    ])
    assert report["classification_accuracy"] == {"status": "MEASURED", "sample_size": 1, "mean": 1.0}
    assert report["retrieval_recall_at_5"]["mean"] == 0.5
    assert report["latency_ms"]["mean"] == 500
    assert report["curriculum_support"] == {"status": "NOT_MEASURED", "sample_size": 0, "mean": None}


def test_evaluation_ignores_malformed_rows_without_counting_them():
    report = evaluate_records([{"metric": "latency_ms", "latency_ms": -1}, {"metric": "other"}])
    assert report["latency_ms"]["status"] == "NOT_MEASURED"
