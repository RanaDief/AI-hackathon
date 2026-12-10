import { cn } from '@/lib/cn'

export type Variant = 'mango' | 'nile' | 'plain'
export type Size = 'md' | 'lg'

const variants: Record<Variant, string> = {
  mango: 'bg-mango text-ink border-mango-deep hover:brightness-105',
  nile: 'bg-nile-ink text-white border-[#064952] hover:brightness-110',
  plain: 'bg-sheet text-ink border-ink/25 hover:bg-paper',
}

const sizes: Record<Size, string> = {
  md: 'min-h-12 px-5 text-lg',
  lg: 'min-h-16 px-7 text-xl',
}

/** Chunky key-like buttons: easy to hit and satisfying to press for young children. */
export function pressClasses(variant: Variant = 'mango', size: Size = 'md', className?: string) {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-b-[5px] font-bold',
    'transition-[transform,border-width] duration-75 select-none',
    'active:translate-y-[3px] active:border-b-2',
    'disabled:cursor-not-allowed disabled:opacity-50 disabled:active:translate-y-0 disabled:active:border-b-[5px]',
    variants[variant],
    sizes[size],
    className,
  )
}
