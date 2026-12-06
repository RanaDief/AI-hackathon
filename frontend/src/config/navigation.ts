import { Blocks, LayoutDashboard, MessageSquare, Settings, Workflow } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface NavigationItem {
  label: string
  path: string
  icon: LucideIcon
}

/** Sidebar entries. Add a page here and a matching route in `routes.tsx`. */
export const navigationItems: NavigationItem[] = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'AI Assistant', path: '/chat', icon: MessageSquare },
  { label: 'Workflows', path: '/workflows', icon: Workflow },
  { label: 'UI Components', path: '/components', icon: Blocks },
  { label: 'Settings', path: '/settings', icon: Settings },
]
