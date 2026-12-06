import { apiClient } from '@/lib/apiClient'
import { streamSse } from '@/lib/sseClient'
import type { ChatRequest, ChatResponse, ChatStreamEvent } from '@/types/api'

export const chatService = {
  sendMessage: (payload: ChatRequest) => apiClient.post<ChatResponse>('/chat', payload),
  streamMessage: (payload: ChatRequest, signal?: AbortSignal) =>
    streamSse<ChatStreamEvent>('/chat/stream', payload, signal),
}
