import { SendHorizontal, Square } from 'lucide-react'
import { useState, type FormEvent, type KeyboardEvent } from 'react'

import { Button } from '@/components/ui'
import { fieldClasses } from '@/components/ui/Input'
import { cn } from '@/lib/cn'

interface ChatComposerProps {
  isStreaming: boolean
  onSend: (message: string) => void
  onStop: () => void
}

export function ChatComposer({ isStreaming, onSend, onStop }: ChatComposerProps) {
  const [draft, setDraft] = useState('')

  const submit = (event?: FormEvent) => {
    event?.preventDefault()
    if (!draft.trim() || isStreaming) return
    onSend(draft)
    setDraft('')
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) submit(event)
  }

  return (
    <form onSubmit={submit} className="flex items-end gap-2">
      <textarea
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        rows={1}
        placeholder="Ask anything or describe a task to automate… (Shift+Enter for a new line)"
        aria-label="Message"
        className={cn(fieldClasses, 'max-h-40 min-h-11 resize-none py-2.5')}
      />
      {isStreaming ? (
        <Button type="button" variant="secondary" onClick={onStop} aria-label="Stop generating">
          <Square className="size-4" />
        </Button>
      ) : (
        <Button type="submit" disabled={!draft.trim()} aria-label="Send message">
          <SendHorizontal className="size-4" />
        </Button>
      )}
    </form>
  )
}
