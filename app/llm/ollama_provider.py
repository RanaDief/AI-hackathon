"""Optional Ollama adapter. It fails clearly when the local service is absent."""
import json
from urllib.error import URLError
from urllib.request import Request, urlopen
from .provider import Diagnosis, ProviderError


class OllamaProvider:
    name = "ollama"

    def __init__(self, model: str = "qwen3:4b", base_url: str = "http://localhost:11434", timeout: float = 20):
        self.model_id, self.base_url, self.timeout = model, base_url.rstrip("/"), timeout

    def available(self) -> bool:
        try:
            with urlopen(self.base_url + "/api/tags", timeout=min(self.timeout, 2)) as response:
                return response.status == 200
        except (URLError, TimeoutError):
            return False

    def _generate(self, prompt: str) -> str:
        payload = json.dumps({"model": self.model_id, "prompt": prompt, "stream": False, "options": {"temperature": 0.1}}).encode()
        request = Request(self.base_url + "/api/generate", data=payload, headers={"Content-Type": "application/json"})
        try:
            with urlopen(request, timeout=self.timeout) as response:
                return json.loads(response.read()).get("response", "")
        except (URLError, TimeoutError, ValueError) as exc:
            raise ProviderError(f"Ollama request failed: {type(exc).__name__}") from exc

    def generate_explanation(self, *, concept: str, misconception: str, evidence: list[str], simplified: bool = False) -> str:
        if not evidence:
            raise ProviderError("Grounding evidence is required.")
        return self._generate(f"اكتب شرحًا عربيًا مبسطًا من الدليل فقط. المفهوم: {concept}. الصعوبة: {misconception}. الدليل: {' '.join(evidence)}")

    def classify_open_response(self, *, question: str, response: str, misconception_labels: list[str]) -> Diagnosis:
        raw = self._generate(f"Return JSON only with misconception_label, confidence, evidence, explanation, abstained. Allowed: {misconception_labels}. Question: {question}. Response: {response}")
        try:
            return Diagnosis.model_validate_json(raw)
        except ValueError as exc:
            raise ProviderError("Ollama returned invalid diagnosis JSON.") from exc

    def generate_activity_parameters(self, *, template: str, context: dict) -> dict:
        raise ProviderError("Activity generation requires an application-owned schema; use a validated activity builder.")
