import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'

import type { Locale } from '@/domain/types'
import { LocaleProvider } from '@/i18n/LocaleProvider'
import { routes } from '@/routes'
import { AppProvider } from '@/store/AppProvider'
import { createInitialState, type AppState } from '@/store/appReducer'

interface RenderAppOptions {
  path?: string
  locale?: Locale
  /** Picks a learner up front, as if they had chosen one on the welcome screen. */
  studentId?: string
  state?: AppState
}

/** Renders the whole app (providers, layout and routes) at `path`. */
export function renderApp({ path = '/', locale = 'en', studentId, state }: RenderAppOptions = {}) {
  const initialState = state ?? { ...createInitialState(), activeStudentId: studentId ?? null }
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const result = render(
    <LocaleProvider initialLocale={locale}>
      <AppProvider initialState={initialState}>
        <RouterProvider router={router} />
      </AppProvider>
    </LocaleProvider>,
  )
  return { ...result, router }
}
