"""Explicit embedding backends. TestHashEmbedder is never labelled BGE-M3."""
import hashlib
import re


class BgeM3Embedder:
    model_name = "BAAI/bge-m3"

    def __init__(self):
        try:
            from sentence_transformers import SentenceTransformer
        except ImportError as exc:
            raise RuntimeError("Install sentence-transformers to use production BGE-M3 embeddings.") from exc
        self._model = SentenceTransformer(self.model_name)

    def embed(self, texts: list[str]) -> list[list[float]]:
        return self._model.encode(texts, normalize_embeddings=True).tolist()


class TestHashEmbedder:
    """Small deterministic feature hashing for tests only; not semantic/BGE."""
    __test__ = False
    model_name = "test-token-hash-v1"

    def __init__(self, dimensions: int = 256):
        self.dimensions = dimensions

    def embed(self, texts: list[str]) -> list[list[float]]:
        vectors = []
        for text in texts:
            vec = [0.0] * self.dimensions
            for token in re.findall(r"[\w\u0600-\u06ff]+", text.casefold()):
                idx = int(hashlib.sha256(token.encode()).hexdigest()[:8], 16) % self.dimensions
                vec[idx] += 1.0
            norm = sum(v*v for v in vec) ** 0.5 or 1
            vectors.append([v/norm for v in vec])
        return vectors
