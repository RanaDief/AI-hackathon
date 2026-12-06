import { streamSse } from '@/lib/sseClient'
import { jsonResponse, sseResponse } from '@/test/mockFetch'

describe('streamSse', () => {
  afterEach(() => vi.restoreAllMocks())

  it('yields each parsed event in order', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      sseResponse([
        { type: 'delta', text: 'Hel' },
        { type: 'delta', text: 'lo' },
        { type: 'done' },
      ]),
    )

    const events = []
    for await (const event of streamSse('/chat/stream', {})) events.push(event)

    expect(events).toEqual([
      { type: 'delta', text: 'Hel' },
      { type: 'delta', text: 'lo' },
      { type: 'done' },
    ])
  })

  it('throws an ApiError with the backend message on HTTP errors', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ error: { code: 'ai_not_configured', message: 'No credentials' } }, 503),
    )

    await expect(streamSse('/chat/stream', {}).next()).rejects.toMatchObject({
      status: 503,
      code: 'ai_not_configured',
      message: 'No credentials',
    })
  })
})
