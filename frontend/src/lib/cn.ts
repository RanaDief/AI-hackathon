import { clsx, type ClassValue } from 'clsx'

/** Joins conditional class names: cn('px-2', isActive && 'bg-primary'). */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs)
}
