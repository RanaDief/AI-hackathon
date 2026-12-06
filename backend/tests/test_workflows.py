from fastapi.testclient import TestClient


def test_list_workflows_includes_meeting_digest(client: TestClient) -> None:
    response = client.get("/api/v1/workflows")

    assert response.status_code == 200
    ids = [workflow["id"] for workflow in response.json()]
    assert "meeting-notes-digest" in ids


def test_run_workflow_executes_every_step(client: TestClient) -> None:
    response = client.post(
        "/api/v1/workflows/meeting-notes-digest/runs",
        json={"input": "Alice   will send the\n report by Friday."},
    )

    assert response.status_code == 200
    body = response.json()
    assert [s["step_id"] for s in body["steps"]] == [
        "clean_input",
        "summarize",
        "extract_actions",
        "report",
    ]
    assert body["steps"][0]["output"] == "Alice will send the report by Friday."
    assert body["output"].startswith("## Summary")


def test_run_unknown_workflow_returns_404(client: TestClient) -> None:
    response = client.post("/api/v1/workflows/does-not-exist/runs", json={"input": "x"})

    assert response.status_code == 404
    assert response.json()["error"]["code"] == "not_found"
