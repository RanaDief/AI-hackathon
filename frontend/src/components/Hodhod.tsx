import { cn } from '@/lib/cn'

export type HodhodMood = 'happy' | 'thinking' | 'cheer'

interface HodhodProps {
  mood?: HodhodMood
  className?: string
}

/**
 * Hodhod the hoopoe, the tutor character. Drawn facing the reading direction's content
 * (left in Arabic, mirrored in English). Decorative: the surrounding text carries meaning.
 */
export function Hodhod({ mood = 'happy', className }: HodhodProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      className={cn('shrink-0 ltr:-scale-x-100', className)}
    >
      {/* Crest: fanned feathers with dark tips. Wiggles when cheering. */}
      <g className={cn(mood === 'cheer' && 'animate-crest')}>
        {[-38, -20, -2, 16, 34].map((angle) => (
          <g key={angle} transform={`rotate(${angle} 56 34)`}>
            <path d="M56 34 C50 20 52 8 56 2 C60 8 62 20 56 34 Z" fill="#f0a347" />
            <path d="M53.6 8 C54.6 5 55.4 3.4 56 2 C56.6 3.4 57.4 5 58.4 8 Z" fill="#1b2559" />
            <path d="M54.6 12 L57.4 12 L57 10 L55 10 Z" fill="#ffffff" />
          </g>
        ))}
      </g>

      {/* Tail and legs */}
      <path d="M86 84 L112 96 L108 104 L84 94 Z" fill="#1b2559" />
      <path d="M96 89 L99 91 M103 92 L106 94" stroke="#fff" strokeWidth="2.5" />
      <path
        d="M54 98 L50 114 M66 98 L66 114"
        stroke="#a0603a"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Body */}
      <ellipse cx="64" cy="76" rx="30" ry="24" fill="#f0a347" />
      <ellipse cx="58" cy="84" rx="18" ry="12" fill="#ffd9a3" />

      {/* Striped wing */}
      <path d="M62 66 C76 60 94 66 96 80 C88 88 72 88 62 80 Z" fill="#1b2559" />
      <path d="M70 66 L74 84 M80 65 L84 85 M89 70 L91 82" stroke="#fff" strokeWidth="3" />

      {/* Head */}
      <circle cx="52" cy="46" r="19" fill="#f6b15c" />
      <circle cx="44" cy="54" r="4.5" fill="#ff8fa8" opacity="0.7" />

      {/* Beak: long and slightly curved, like a real hoopoe's. */}
      <path d="M35 47 C24 50 14 56 6 64 C16 58 26 54 36 52 Z" fill="#3a2a1f" />

      {/* Eye */}
      {mood === 'cheer' ? (
        <path
          d="M43 42 Q47 37 51 42"
          stroke="#1b2559"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      ) : (
        <>
          <circle cx="47" cy="42" r="5" fill="#fff" />
          <circle
            cx={mood === 'thinking' ? 48 : 46}
            cy={mood === 'thinking' ? 39.5 : 42}
            r="2.6"
            fill="#1b2559"
          />
        </>
      )}
    </svg>
  )
}
