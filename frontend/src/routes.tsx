import type { RouteObject } from 'react-router'

import { AppShell } from '@/components/AppShell'
import { RequireStudent } from '@/components/RequireStudent'
import { GrownUpsPage } from '@/pages/GrownUpsPage'
import { HomePage } from '@/pages/HomePage'
import { LessonPage } from '@/pages/LessonPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { ProgressPage } from '@/pages/ProgressPage'
import { WelcomePage } from '@/pages/WelcomePage'

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <WelcomePage /> },
      {
        element: <RequireStudent />,
        children: [
          { path: 'learn', element: <HomePage /> },
          { path: 'learn/:lessonId', element: <LessonPage /> },
          { path: 'progress', element: <ProgressPage /> },
        ],
      },
      { path: 'grown-ups', element: <GrownUpsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
