from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient

from app.ai.providers import get_ai_provider
from app.ai.providers.mock_provider import MockProvider
from app.main import create_app


@pytest.fixture
def mock_provider() -> MockProvider:
    return MockProvider(stream_delay_seconds=0)


@pytest.fixture
def client(mock_provider: MockProvider) -> Iterator[TestClient]:
    app = create_app()
    app.dependency_overrides[get_ai_provider] = lambda: mock_provider
    with TestClient(app) as test_client:
        yield test_client
