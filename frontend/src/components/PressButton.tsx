import type { ButtonHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router'

import { pressClasses, type Size, type Variant } from '@/components/pressClasses'

interface PressButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

export function PressButton({
  variant,
  size,
  className,
  type = 'button',
  ...props
}: PressButtonProps) {
  return <button type={type} className={pressClasses(variant, size, className)} {...props} />
}

interface PressLinkProps extends LinkProps {
  variant?: Variant
  size?: Size
}

export function PressLink({ variant, size, className, ...props }: PressLinkProps) {
  return (
    <Link className={pressClasses(variant, size, className as string | undefined)} {...props} />
  )
}
