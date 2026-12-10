import { cn } from '@/lib/cn'

export type Variant = 'primary' | 'dark' | 'plain'
export type Size = 'md' | 'lg'

const variants: Record<Variant, string> = {
  primary: 'bg-brand text-white shadow-[0_8px_20px_rgb(128_98_232/0.3)] hover:bg-[#7253e0]',
  dark: 'bg-ink text-white shadow-[0_8px_20px_rgb(32_26_39/0.18)] hover:bg-night',
  plain: 'border-2 border-ink/10 bg-sheet text-ink hover:border-brand/50 hover:bg-brand-wash/40',
}

const sizes: Record<Size, string> = {
  md: 'min-h-12 rounded-2xl px-5 text-lg',
  lg: 'min-h-14 rounded-[1.15rem] px-7 text-xl',
}

/** Big, soft, rounded buttons (from the template): easy to hit for young children. */
export function pressClasses(variant: Variant = 'primary', size: Size = 'md', className?: string) {
  return cn(
    'inline-flex items-center justify-center gap-2 font-bold select-none',
    'transition-[transform,background-color,border-color] duration-100 active:scale-[0.97]',
    'disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100',
    variants[variant],
    sizes[size],
    className,
  )
}
