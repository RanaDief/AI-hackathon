import { screen } from '@testing-library/react'

import { jsonResponse } from '@/test/mockFetch'
import { renderRoute } from '@/test/renderWithProviders'

describe('routes', () => {
  beforeEach(() => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({ status: 'ok' }))
  })
  afterEach(() => vi.restoreAllMocks())

  it.each([
    ['/', 'Dashboard'],
    ['/chat', 'AI Assistant'],
    ['/components', 'UI Components'],
    ['/settings', 'Settings'],
  ])('renders %s', async (path, heading) => {
    renderRoute(path)
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
  })

  it('shows the 404 page for unknown routes', async () => {
    renderRoute('/does-not-exist')
    expect(await screen.findByText('Page not found')).toBeInTheDocument()
  })
})
