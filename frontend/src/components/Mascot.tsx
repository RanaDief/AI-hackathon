import { cn } from '@/lib/cn'

export type MascotMood = 'happy' | 'thinking' | 'cheer'

interface MascotProps {
  mood?: MascotMood
  className?: string
}

/**
 * Fahemny (فهّمني), the tutor character: a friendly young teacher with a star badge.
 * Decorative: the surrounding text carries the meaning.
 */
export function Mascot({ mood = 'happy', className }: MascotProps) {
  return (
    <svg
      viewBox="0 0 150 150"
      aria-hidden="true"
      className={cn('shrink-0 drop-shadow-[0_8px_8px_rgb(48_35_63/0.15)]', className)}
    >
      {/* Hair (back) */}
      <path d="M38 58C29 30 50 14 75 14s46 16 37 44" fill="#292036" />
      {/* Face */}
      <path
        d="M45 54c0-24 14-34 30-34s30 10 30 34v20c0 24-13 39-30 39S45 98 45 74Z"
        fill="#f6bc8b"
      />
      {/* Fringe */}
      <path
        d="M45 56c0-25 13-38 31-38 20 0 31 15 31 38-6-1-13-9-16-17-10 11-26 17-46 17Z"
        fill="#34263e"
      />
      {/* Ears */}
      <path
        d="M48 70c-5-6-12-2-10 6 1 6 6 8 10 8M103 70c5-6 12-2 10 6-1 6-6 8-10 8"
        fill="#f6bc8b"
      />
      {/* Cheeks */}
      <circle cx="56" cy="80" r="5" fill="#ef8f8f" opacity="0.35" />
      <circle cx="95" cy="80" r="5" fill="#ef8f8f" opacity="0.35" />

      {/* Eyes and mouth change with the mood. */}
      {mood === 'cheer' ? (
        <>
          <path
            d="M57 70q5-7 10 0M84 70q5-7 10 0"
            fill="none"
            stroke="#241b2c"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path d="M63 84c7 11 18 11 25 0Z" fill="#8e3d4a" />
        </>
      ) : mood === 'thinking' ? (
        <>
          <circle cx="64" cy="65" r="4" fill="#241b2c" />
          <circle cx="91" cy="65" r="4" fill="#241b2c" />
          <path
            d="M68 89q7 2 14-2"
            fill="none"
            stroke="#8e3d4a"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="62" cy="68" r="4" fill="#241b2c" />
          <circle cx="89" cy="68" r="4" fill="#241b2c" />
          <path
            d="M66 86c6 6 13 6 19 0"
            fill="none"
            stroke="#8e3d4a"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      )}

      {/* Shirt and collar */}
      <path d="M57 104c10 9 27 9 36 0 20 6 31 20 32 43H25c1-23 12-37 32-43Z" fill="#7857e8" />
      <path d="M65 109h20l-10 15Z" fill="#fff4b5" />

      {/* Star badge: wiggles when cheering. */}
      <g className={cn(mood === 'cheer' && 'animate-crest')}>
        <circle cx="115" cy="31" r="19" fill="#ffcf58" />
        <path d="m115 19 3.5 7 7.5 1-5.5 5 1.5 8-7-4-7 4 1.5-8-5.5-5 7.5-1Z" fill="#fff" />
      </g>
    </svg>
  )
}
