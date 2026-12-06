import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { jsonResponse, sseResponse } from '@/test/mockFetch'
import { renderRoute } from '@/test/renderWithProviders'

describe('ChatPage', () => {
  afterEach(() => vi.restoreAllMocks())

  it('streams the assistant reply into the transcript', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input)
      if (url.endsWith('/health')) return jsonResponse({ status: 'ok' })
      return sseResponse([
        { type: 'delta', text: 'Hello ' },
        { type: 'delta', text: 'there!' },
        { type: 'done' },
      ])
    })
    renderRoute('/chat')

    await userEvent.type(screen.getByRole('textbox', { name: 'Message' }), 'Hi{Enter}')

    expect(await screen.findByText('Hi')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByText('Hello there!')).toBeInTheDocument())
  })
})
