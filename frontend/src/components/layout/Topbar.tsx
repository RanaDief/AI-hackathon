import { Menu, Moon, Sun } from 'lucide-react'

import { Badge } from '@/components/ui'
import { useTheme } from '@/hooks/useTheme'
import { useAsync } from '@/hooks/useAsync'
import { healthService } from '@/services/healthService'

interface TopbarProps {
  onMenuClick: () => void
}

export function Topbar({ onMenuClick }: TopbarProps) {
  const { theme, toggleTheme } = useTheme()
  const { data: health, error } = useAsync(healthService.getHealth)

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-surface px-4 lg:px-8">
      <button
        onClick={onMenuClick}
        className="rounded-lg p-2 text-muted hover:bg-surface-muted lg:hidden"
        aria-label="Open navigation"
      >
        <Menu className="size-5" />
      </button>

      <div className="ml-auto flex items-center gap-3">
        {health && <Badge tone="success">API online</Badge>}
        {error && <Badge tone="danger">API offline</Badge>}
        <button
          onClick={toggleTheme}
          className="rounded-lg p-2 text-muted hover:bg-surface-muted"
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </button>
      </div>
    </header>
  )
}
