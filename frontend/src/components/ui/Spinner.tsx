import { cn } from '@/lib/cn'

const sizeClasses = { sm: 'size-4 border-2', md: 'size-6 border-2', lg: 'size-10 border-3' }

interface SpinnerProps {
  size?: keyof typeof sizeClasses
  className?: string
}

export function Spinner({ size = 'md', className }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cn(
        'inline-block animate-spin rounded-full border-current border-t-transparent',
        sizeClasses[size],
        className,
      )}
    />
  )
}
