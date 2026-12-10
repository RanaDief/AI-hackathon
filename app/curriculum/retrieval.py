"""Metadata-first retrieval with an explicit no-grounding outcome."""
from dataclasses import dataclass
from .models import CurriculumChunk
from .embeddings import BgeM3Embedder


@dataclass
class RetrievalResult:
    status: str
    results: list[dict]


class CurriculumRetriever:
    def __init__(self, chunks: list[CurriculumChunk], embedder=None, threshold: float = 0.35):
        self.chunks, self.embedder, self.threshold = chunks, embedder, threshold
        self._vectors = embedder.embed([c.text for c in chunks]) if embedder else None

    def search(self, *, grade: int, subject: str, lesson: str | None = None, lesson_id: str | None = None,
               topic_id: str | None = None, concept: str = "", misconception: str = "", query: str = "", top_k: int = 5) -> RetrievalResult:
        if top_k < 1:
            raise ValueError("top_k must be positive")
        # Hard filters run before any similarity calculation.
        indices = [i for i, c in enumerate(self.chunks) if c.grade == grade and c.subject.casefold() == subject.casefold()
                   and (lesson is None or c.lesson.casefold() == lesson.casefold())
                   and (lesson_id is None or c.lesson_id == lesson_id)
                   and (topic_id is None or c.topic_id == topic_id)]
        if not indices:
            return RetrievalResult("NO_GROUNDING", [])
        q = " ".join([query, concept, misconception]).strip()
        if self.embedder:
            qv = self.embedder.embed([q])[0]
            ranked = [(self._cosine(qv, self._vectors[i]), i) for i in indices]
        else:
            q_tokens = set(q.casefold().split())
            ranked = []
            for i in indices:
                text_tokens = set(self.chunks[i].text.casefold().split())
                score = len(q_tokens & text_tokens) / (len(q_tokens) ** 0.5 * max(1, len(text_tokens)) ** 0.5) if q_tokens else 0
                ranked.append((score, i))
        ranked.sort(reverse=True)
        selected = [(score, i) for score, i in ranked if score >= self.threshold][:top_k]
        if not selected:
            return RetrievalResult("NO_GROUNDING", [])
        return RetrievalResult("GROUNDED", [self._result(self.chunks[i], score) for score, i in selected])

    @staticmethod
    def _cosine(a, b):
        return sum(x*y for x, y in zip(a, b)) / ((sum(x*x for x in a)*sum(y*y for y in b)) ** 0.5 or 1)

    @staticmethod
    def _result(chunk, score):
        return {"chunk_id": chunk.chunk_id, "text": chunk.text, "textbook_title": chunk.textbook_title,
                "edition": chunk.textbook_edition, "page_number": chunk.page_number, "score": score,
                "metadata": chunk.model_dump(exclude={"text"})}


class ChromaCurriculumIndex:
    """Persistent Chroma adapter. Installation/storage failures are surfaced."""
    def __init__(self, path: str, embedder: BgeM3Embedder | None = None, collection_name="curriculum"):
        try:
            import chromadb
        except ImportError as exc:
            raise RuntimeError("Install chromadb for persistent curriculum indexing.") from exc
        self.client = chromadb.PersistentClient(path=path)
        self.collection = self.client.get_or_create_collection(collection_name, metadata={"hnsw:space": "cosine"})
        self.embedder = embedder or BgeM3Embedder()

    def rebuild(self, chunks: list[CurriculumChunk]):
        if not chunks:
            raise ValueError("Refusing to replace a curriculum index with an empty source.")
        if any(c.review_status != "reviewed" for c in chunks):
            raise ValueError("Only educator-reviewed curriculum can enter the official serving index.")
        self._replace_chunks(chunks)

    def _replace_chunks(self, chunks: list[CurriculumChunk]):
        old_ids=set(self.collection.get(include=[]).get("ids",[]))
        new_ids={c.chunk_id for c in chunks}
        for start in range(0, len(chunks), 64):
            batch = chunks[start:start+64]
            self.collection.upsert(ids=[c.chunk_id for c in batch], documents=[c.text for c in batch],
                                embeddings=self.embedder.embed([c.text for c in batch]),
                                metadatas=[c.model_dump(exclude={"text"}, exclude_none=True) for c in batch])
        obsolete=old_ids-new_ids
        if obsolete:
            self.collection.delete(ids=list(obsolete))

    def search(self, *, grade: int, subject: str, lesson: str | None = None,
               lesson_id: str | None = None, topic_id: str | None = None,
               concept: str = "", misconception: str = "", query: str = "", top_k: int = 5,
               threshold: float = 0.35) -> RetrievalResult:
        where = {"$and": [{"grade": {"$eq": grade}}, {"subject": {"$eq": subject}}]}
        if lesson:
            where["$and"].append({"lesson": {"$eq": lesson}})
        if lesson_id:
            where["$and"].append({"lesson_id": {"$eq": lesson_id}})
        if topic_id:
            where["$and"].append({"topic_id": {"$eq": topic_id}})
        # Chroma applies where before vector ranking.
        query_text = " ".join([query, concept, misconception]).strip()
        try:
            response = self.collection.query(query_embeddings=self.embedder.embed([query_text]),
                n_results=top_k, where=where, include=["documents", "metadatas", "distances"])
        except Exception as exc:
            raise RuntimeError(f"Curriculum index query failed: {type(exc).__name__}") from exc
        results = []
        for text, metadata, distance in zip(response.get("documents", [[]])[0], response.get("metadatas", [[]])[0], response.get("distances", [[]])[0]):
            score = 1.0 - float(distance)
            if score >= threshold:
                metadata = dict(metadata)
                results.append({"chunk_id":metadata["chunk_id"],"text":text,"textbook_title":metadata["textbook_title"],
                    "edition":metadata["textbook_edition"],"page_number":metadata["page_number"],"score":score,"metadata":metadata})
        return RetrievalResult("GROUNDED" if results else "NO_GROUNDING", results)


class ChromaReviewIndex(ChromaCurriculumIndex):
    """Separate curator-only Chroma collection for unreviewed source QA.

    Use only with an explicitly supplied embedder such as TestHashEmbedder.
    This collection must never be attached to a learner-serving workflow.
    """
    def __init__(self, path: str, embedder, collection_name="curriculum_review_only"):
        super().__init__(path, embedder=embedder, collection_name=collection_name)

    def rebuild(self, chunks: list[CurriculumChunk]):
        if not chunks:
            raise ValueError("Refusing to replace the review index with an empty source.")
        if any(c.review_status != "unreviewed" for c in chunks):
            raise ValueError("The curator-only review index accepts only unreviewed source chunks.")
        self._replace_chunks(chunks)
