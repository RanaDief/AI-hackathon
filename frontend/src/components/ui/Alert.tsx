import { AlertCircle, CheckCircle2, Info } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

type AlertTone = 'info' | 'success' | 'danger'

const toneConfig = {
  info: { icon: Info, classes: 'border-primary/30 bg-primary/5 text-foreground' },
  success: { icon: CheckCircle2, classes: 'border-success/30 bg-success/5 text-foreground' },
  danger: { icon: AlertCircle, classes: 'border-danger/30 bg-danger/5 text-foreground' },
} satisfies Record<AlertTone, unknown>

interface AlertProps {
  tone?: AlertTone
  title?: string
  children: ReactNode
  className?: string
}

export function Alert({ tone = 'info', title, children, className }: AlertProps) {
  const { icon: Icon, classes } = toneConfig[tone]
  return (
    <div
      role="alert"
      className={cn('flex gap-3 rounded-lg border p-3 text-sm', classes, className)}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div>
        {title && <p className="font-medium">{title}</p>}
        <div className="text-muted">{children}</div>
      </div>
    </div>
  )
}
