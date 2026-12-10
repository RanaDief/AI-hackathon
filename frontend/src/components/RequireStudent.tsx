import { Navigate, Outlet } from 'react-router'

import { useActiveStudent } from '@/store/appContext'

/** Learner pages need a picked learner; otherwise go back to the welcome screen. */
export function RequireStudent() {
  return useActiveStudent() ? <Outlet /> : <Navigate to="/" replace />
}
