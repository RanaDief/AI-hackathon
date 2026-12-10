import { useEffect, useMemo, useReducer, type ReactNode } from 'react'

import type { Consent } from '@/domain/types'
import { readStorage, removeStorage, writeStorage } from '@/lib/storage'
import { AppContext } from '@/store/appContext'
import { appReducer, createInitialState, type AppState } from '@/store/appReducer'

const STATE_KEY = 'hodhod-demo-state-v1'
const CONSENT_KEY = 'hodhod-consent-v1'

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isConsent = (value: unknown): value is Consent =>
  isObject(value) &&
  typeof value.voice === 'boolean' &&
  typeof value.saveProgress === 'boolean' &&
  typeof value.shareWithTeacher === 'boolean'

type StoredState = Omit<AppState, 'consent'>

const isStoredState = (value: unknown): value is StoredState =>
  isObject(value) && isObject(value.students) && Array.isArray(value.reviews)

function loadState(): AppState {
  const initial = createInitialState()
  const consent = readStorage(CONSENT_KEY, isConsent) ?? initial.consent
  const stored = consent.saveProgress ? readStorage(STATE_KEY, isStoredState) : undefined
  return { ...initial, ...stored, consent }
}

/**
 * Holds learners, consent and the review queue. Progress is saved to this device only while
 * the "save progress" consent is on; turning it off erases the saved copy.
 */
export function AppProvider({
  children,
  initialState,
}: {
  children: ReactNode
  initialState?: AppState
}) {
  const [state, dispatch] = useReducer(appReducer, initialState, (seed) => seed ?? loadState())

  useEffect(() => {
    writeStorage(CONSENT_KEY, state.consent)
    if (!state.consent.saveProgress) {
      removeStorage(STATE_KEY)
      return
    }
    const stored: StoredState = {
      activeStudentId: state.activeStudentId,
      students: state.students,
      reviews: state.reviews,
    }
    writeStorage(STATE_KEY, stored)
  }, [state])

  const value = useMemo(() => ({ state, dispatch }), [state])
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
