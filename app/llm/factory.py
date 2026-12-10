from app.config.settings import Settings, settings
from .provider import MockLLMProvider, ProviderError


def get_provider(config: Settings = settings):
    if config.llm_provider == "mock":
        return MockLLMProvider()
    if config.llm_provider == "ollama":
        from .ollama_provider import OllamaProvider
        provider = OllamaProvider(config.ollama_model, config.ollama_base_url, config.request_timeout_seconds)
        if not provider.available():
            raise ProviderError("Ollama is unavailable. Start Ollama and pull the configured model, or select LLM_PROVIDER=mock.")
        return provider
    if config.llm_provider == "gemini":
        from .gemini_provider import GeminiProvider
        provider = GeminiProvider(config.gemini_model)
        if not provider.api_key:
            raise ProviderError("GEMINI_API_KEY is not configured.")
        return provider
    raise ProviderError(f"Unsupported LLM_PROVIDER: {config.llm_provider}")
