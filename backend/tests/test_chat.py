import json

from fastapi.testclient import TestClient


def test_chat_returns_assistant_message(client: TestClient) -> None:
    response = client.post("/api/v1/chat", json={"messages": [{"role": "user", "content": "hi"}]})

    assert response.status_code == 200
    body = response.json()
    assert body["message"]["role"] == "assistant"
    assert body["message"]["content"] == "[mock] You said: hi"


def test_chat_rejects_empty_messages(client: TestClient) -> None:
    response = client.post("/api/v1/chat", json={"messages": []})

    assert response.status_code == 422


def test_chat_stream_emits_deltas_then_done(client: TestClient) -> None:
    with client.stream(
        "POST", "/api/v1/chat/stream", json={"messages": [{"role": "user", "content": "hello"}]}
    ) as response:
        assert response.headers["content-type"].startswith("text/event-stream")
        events = [
            json.loads(line.removeprefix("data: "))
            for line in response.iter_lines()
            if line.startswith("data: ")
        ]

    assert events[-1] == {"type": "done"}
    text = "".join(e["text"] for e in events if e["type"] == "delta")
    assert text.strip() == "[mock] You said: hello"
