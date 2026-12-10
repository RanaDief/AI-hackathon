import type { AvatarId } from '@/domain/types'
import { cn } from '@/lib/cn'

const avatars: Record<AvatarId, { emoji: string; tone: string }> = {
  falcon: { emoji: '🦅', tone: 'bg-lavender' },
  cat: { emoji: '🐱', tone: 'bg-butter' },
  camel: { emoji: '🐪', tone: 'bg-mint-wash' },
}

/** A learner's picture: an animal, never a photo. Decorative; the name sits next to it. */
export function Avatar({
  id,
  className,
  toned = true,
}: {
  id: AvatarId
  className?: string
  /** Use the avatar's own background colour; turn off to let `className` set one. */
  toned?: boolean
}) {
  const avatar = avatars[id]
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center rounded-full leading-none',
        toned && avatar.tone,
        className,
      )}
    >
      {avatar.emoji}
    </span>
  )
}
