import type { AvatarId } from '@/domain/types'
import { cn } from '@/lib/cn'

const avatars: Record<AvatarId, { emoji: string; tone: string }> = {
  falcon: { emoji: '🦅', tone: 'bg-nile-wash' },
  cat: { emoji: '🐱', tone: 'bg-mango-wash' },
  camel: { emoji: '🐪', tone: 'bg-hibiscus-wash' },
}

/** A learner's picture: an animal, never a photo. Decorative; the name sits next to it. */
export function Avatar({ id, className }: { id: AvatarId; className?: string }) {
  const avatar = avatars[id]
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center rounded-full leading-none',
        avatar.tone,
        className,
      )}
    >
      {avatar.emoji}
    </span>
  )
}
