import type { RetrievedChunk } from '@/agent/types'
import { misconceptions } from '@/data/concepts'
import type { ConceptId, CurriculumChunk, MisconceptionId } from '@/domain/types'

export interface RetrievalQuery {
  conceptIds: ConceptId[]
  misconceptionId?: MisconceptionId
}

const CONCEPT_WEIGHT = 3
const KEYWORD_WEIGHT = 1

/**
 * Curriculum retrieval. Stands in for BGE-M3 embeddings + ChromaDB: chunks are scored by
 * concept tags and by overlap with the misconception's keywords, then the top `k` returned.
 */
export function retrieve(
  corpus: CurriculumChunk[],
  query: RetrievalQuery,
  k = 2,
): RetrievedChunk[] {
  const keywords = query.misconceptionId ? misconceptions[query.misconceptionId].keywords : []
  const maxScore = CONCEPT_WEIGHT + KEYWORD_WEIGHT * keywords.length

  return corpus
    .map((chunk) => {
      const conceptHits = chunk.conceptIds.filter((id) => query.conceptIds.includes(id)).length
      const keywordHits = keywords.filter((word) => chunk.keywords.includes(word)).length
      const raw = CONCEPT_WEIGHT * Math.min(conceptHits, 1) + KEYWORD_WEIGHT * keywordHits
      return { chunk, raw }
    })
    .filter(({ raw }) => raw > 0)
    .sort((a, b) => b.raw - a.raw)
    .slice(0, k)
    .map(({ chunk, raw }) => ({ chunk, score: Math.round((raw / maxScore) * 100) / 100 }))
}
