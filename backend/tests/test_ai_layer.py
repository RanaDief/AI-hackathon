import pytest

from app.ai.prompts import list_prompts, load_prompt
from app.ai.providers.anthropic_provider import AnthropicProvider
from app.ai.types import ChatMessage, CompletionRequest
from app.core.exceptions import NotFoundError


def test_load_prompt_fills_placeholders() -> None:
    assert "3 bullet points" in load_prompt("summarizer", length="3")


def test_load_unknown_prompt_raises() -> None:
    with pytest.raises(NotFoundError):
        load_prompt("missing_prompt")


def test_bundled_prompts_are_listed() -> None:
    assert {"assistant", "summarizer", "action_item_extractor"} <= set(list_prompts())


def test_anthropic_request_params() -> None:
    provider = AnthropicProvider(model="claude-opus-5-5", max_tokens=1000, effort="medium")
    params = provider._build_params(
        CompletionRequest(
            system_prompt="Be brief.", messages=[ChatMessage(role="user", content="Hi")]
        )
    )

    assert params["model"] == "claude-opus-5-5"
    assert params["system"] == "Be brief."
    assert params["thinking"] == {"type": "adaptive"}
    assert params["output_config"] == {"effort": "medium"}
    assert params["fallbacks"] == "default"
    assert params["messages"] == [{"role": "user", "content": "Hi"}]
