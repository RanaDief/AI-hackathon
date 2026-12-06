import { buildUrl, toApiError } from '@/lib/apiClient'

/**
 * POSTs JSON and yields each parsed `data:` event from a Server-Sent Events response.
 * (The browser's EventSource only supports GET, so we read the stream manually.)
 */
export async function* streamSse<T>(
  path: string,
  body: unknown,
  signal?: AbortSignal,
): AsyncGenerator<T> {
  const response = await fetch(buildUrl(path), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
    body: JSON.stringify(body),
    signal,
  })
  if (!response.ok) throw await toApiError(response)
  if (!response.body) throw new Error('Streaming is not supported by this browser.')

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer = ''

  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += value
    const events = buffer.split('\n\n')
    buffer = events.pop() ?? ''
    for (const event of events) {
      yield* parseEvent<T>(event)
    }
  }
  if (buffer.trim()) yield* parseEvent<T>(buffer)
}

function* parseEvent<T>(rawEvent: string): Generator<T> {
  for (const line of rawEvent.split('\n')) {
    if (line.startsWith('data:')) {
      yield JSON.parse(line.slice(5).trim()) as T
    }
  }
}
