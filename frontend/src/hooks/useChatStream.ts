import { useCallback, useRef, useState } from 'react'

import { chatService } from '@/services/chatService'
import type { ChatMessage } from '@/types/api'

interface UseChatStreamResult {
  messages: ChatMessage[]
  isStreaming: boolean
  error: string | undefined
  sendMessage: (content: string) => Promise<void>
  stop: () => void
  reset: () => void
}

/** Keeps a chat transcript and streams assistant replies token by token. */
export function useChatStream(systemPrompt?: string): UseChatStreamResult {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string>()
  const abortControllerRef = useRef<AbortController | null>(null)

  const appendToLastMessage = (text: string) =>
    setMessages((current) => {
      const next = [...current]
      const last = next[next.length - 1]
      if (last?.role !== 'assistant') return current
      next[next.length - 1] = { ...last, content: last.content + text }
      return next
    })

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim()
      if (!trimmed || isStreaming) return

      const history: ChatMessage[] = [...messages, { role: 'user', content: trimmed }]
      setMessages([...history, { role: 'assistant', content: '' }])
      setError(undefined)
      setIsStreaming(true)

      const controller = new AbortController()
      abortControllerRef.current = controller

      try {
        const stream = chatService.streamMessage(
          { messages: history, system_prompt: systemPrompt },
          controller.signal,
        )
        for await (const event of stream) {
          if (event.type === 'delta') appendToLastMessage(event.text)
          if (event.type === 'error') setError(event.message)
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError') setError((err as Error).message)
      } finally {
        setIsStreaming(false)
        abortControllerRef.current = null
      }
    },
    [isStreaming, messages, systemPrompt],
  )

  const stop = useCallback(() => abortControllerRef.current?.abort(), [])

  const reset = useCallback(() => {
    abortControllerRef.current?.abort()
    setMessages([])
    setError(undefined)
  }, [])

  return { messages, isStreaming, error, sendMessage, stop, reset }
}
