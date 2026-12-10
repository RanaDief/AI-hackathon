"""Optional Gemini adapter; importing the app never requires credentials/SDK."""
import os
from .provider import Diagnosis, ProviderError


class GeminiProvider:
    name = "gemini"

    def __init__(self, model: str = "gemini-2.5-flash", api_key: str | None = None):
        self.model_id = model
        self.api_key = api_key or os.getenv("GEMINI_API_KEY")

    def _generate(self, prompt: str) -> str:
        if not self.api_key:
            raise ProviderError("GEMINI_API_KEY is not configured.")
        try:
            from google import genai
            client = genai.Client(api_key=self.api_key)
            return client.models.generate_content(model=self.model_id, contents=prompt).text or ""
        except ImportError as exc:
            raise ProviderError("Install the optional google-genai package to use Gemini.") from exc
        except Exception as exc:
            raise ProviderError(f"Gemini request failed: {type(exc).__name__}") from exc

    def generate_explanation(self, *, concept: str, misconception: str, evidence: list[str], simplified: bool = False) -> str:
        if not evidence:
            raise ProviderError("Grounding evidence is required.")
        return self._generate(f"اكتب شرحًا عربيًا بسيطًا مستندًا فقط إلى الدليل. المفهوم: {concept}. الالتباس: {misconception}. الدليل: {' '.join(evidence)}")

    def classify_open_response(self, *, question: str, response: str, misconception_labels: list[str]) -> Diagnosis:
        raw = self._generate(f"Return JSON only with misconception_label, confidence, evidence, explanation, abstained. Allowed labels: {misconception_labels}. Question: {question}. Student response: {response}")
        try:
            return Diagnosis.model_validate_json(raw)
        except ValueError as exc:
            raise ProviderError("Gemini returned invalid diagnosis JSON.") from exc

    def generate_activity_parameters(self, *, template: str, context: dict) -> dict:
        raise ProviderError("Activity parameters must be built and validated by the application.")
