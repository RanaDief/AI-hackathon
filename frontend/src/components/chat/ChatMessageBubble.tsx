import { Bot, User } from 'lucide-react'
import Markdown from 'react-markdown'

import { cn } from '@/lib/cn'
import type { ChatMessage } from '@/types/api'

interface ChatMessageBubbleProps {
  message: ChatMessage
  isStreaming?: boolean
}

export function ChatMessageBubble({ message, isStreaming = false }: ChatMessageBubbleProps) {
  const isUser = message.role === 'user'
  const Icon = isUser ? User : Bot

  return (
    <div className={cn('flex gap-3', isUser && 'flex-row-reverse')}>
      <div
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-full',
          isUser ? 'bg-primary text-primary-foreground' : 'bg-surface-muted text-foreground',
        )}
      >
        <Icon className="size-4" />
      </div>
      <div
        className={cn(
          'max-w-[80%] rounded-2xl px-4 py-2.5 text-sm',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'border border-border bg-surface text-foreground',
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          <div className="markdown">
            <Markdown>{message.content}</Markdown>
            {isStreaming && (
              <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-current align-middle" />
            )}
          </div>
        )}
      </div>
    </div>
  )
}
