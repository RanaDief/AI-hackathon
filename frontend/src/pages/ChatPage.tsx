import { MessageSquare, RotateCcw } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { ChatComposer } from '@/components/chat/ChatComposer'
import { ChatMessageBubble } from '@/components/chat/ChatMessageBubble'
import { Alert, Button, Card, EmptyState, PageHeader } from '@/components/ui'
import { useChatStream } from '@/hooks/useChatStream'

const suggestions = [
  'Summarize the key points of a long email thread',
  'Draft a workflow to triage customer support tickets',
  'Extract action items from my meeting notes',
]

export function ChatPage() {
  const { messages, isStreaming, error, sendMessage, stop, reset } = useChatStream()
  const scrollAnchorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollAnchorRef.current?.scrollIntoView?.({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="AI Assistant"
        description="Streaming chat backed by the configured AI provider."
        actions={
          messages.length > 0 && (
            <Button variant="secondary" size="sm" onClick={reset}>
              <RotateCcw className="size-4" /> New chat
            </Button>
          )
        }
      />

      <Card className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="Start a conversation"
              description="Try one of these prompts or write your own."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  {suggestions.map((suggestion) => (
                    <Button
                      key={suggestion}
                      variant="secondary"
                      size="sm"
                      onClick={() => sendMessage(suggestion)}
                    >
                      {suggestion}
                    </Button>
                  ))}
                </div>
              }
            />
          ) : (
            messages.map((message, index) => (
              <ChatMessageBubble
                key={index}
                message={message}
                isStreaming={isStreaming && index === messages.length - 1}
              />
            ))
          )}
          <div ref={scrollAnchorRef} />
        </div>

        <div className="space-y-3 border-t border-border p-4">
          {error && (
            <Alert tone="danger" title="Something went wrong">
              {error}
            </Alert>
          )}
          <ChatComposer isStreaming={isStreaming} onSend={sendMessage} onStop={stop} />
        </div>
      </Card>
    </div>
  )
}
