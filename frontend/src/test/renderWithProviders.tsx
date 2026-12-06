import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'

import { ThemeProvider } from '@/providers/ThemeProvider'
import { routes } from '@/routes'

/** Renders the full app (layout + routes) at the given URL. */
export function renderRoute(initialPath = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [initialPath] })
  return render(
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>,
  )
}
