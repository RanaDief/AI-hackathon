import { Sparkles } from 'lucide-react'
import { NavLink } from 'react-router'

import { navigationItems } from '@/config/navigation'
import { cn } from '@/lib/cn'

interface SidebarProps {
  isOpen: boolean
  onNavigate: () => void
}

export function Sidebar({ isOpen, onNavigate }: SidebarProps) {
  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-surface transition-transform lg:static lg:translate-x-0',
        isOpen ? 'translate-x-0' : '-translate-x-full',
      )}
    >
      <div className="flex h-16 items-center gap-2 border-b border-border px-5">
        <div className="rounded-lg bg-primary p-1.5 text-primary-foreground">
          <Sparkles className="size-4" />
        </div>
        <span className="font-semibold">AutoPilot AI</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3">
        {navigationItems.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted hover:bg-surface-muted hover:text-foreground',
              )
            }
          >
            <Icon className="size-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-border p-4 text-xs text-muted">Hackathon build · v0.1.0</div>
    </aside>
  )
}
