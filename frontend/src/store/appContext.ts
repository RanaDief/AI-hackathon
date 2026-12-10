import { createContext, useContext, type Dispatch } from 'react'

import { students } from '@/data/students'
import type { StudentProfile, StudentState } from '@/domain/types'
import type { AppAction, AppState } from '@/store/appReducer'
import { emptyStudentState } from '@/store/appReducer'

export interface AppContextValue {
  state: AppState
  dispatch: Dispatch<AppAction>
}

export const AppContext = createContext<AppContextValue | null>(null)

export function useApp(): AppContextValue {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp must be used inside <AppProvider>')
  return value
}

/** The learner currently using the app, or `null` before one is picked. */
export function useActiveStudent(): { profile: StudentProfile; state: StudentState } | null {
  const { state } = useApp()
  const profile = students.find((s) => s.id === state.activeStudentId)
  if (!profile) return null
  return { profile, state: state.students[profile.id] ?? emptyStudentState() }
}
