import type { NileStopId, NileZoneId, Text } from '@/domain/types'

/** Coordinates on the simplified 300×400 map of Egypt used by the Nile activities. */
export const RIVER_PATH = 'M172 392 C166 350 190 305 182 262 C174 220 160 170 152 128'
export const DELTA_WEST = 'M152 128 C142 104 124 74 112 46'
export const DELTA_EAST = 'M152 128 C162 104 176 74 188 46'

export const stops: Record<NileStopId, { x: number; y: number; name: Text }> = {
  aswan: { x: 170, y: 362, name: { ar: 'أسوان', en: 'Aswan' } },
  luxor: { x: 184, y: 284, name: { ar: 'الأقصر', en: 'Luxor' } },
  cairo: { x: 153, y: 132, name: { ar: 'القاهرة', en: 'Cairo' } },
  delta: { x: 150, y: 60, name: { ar: 'الدلتا والبحر', en: 'Delta and the sea' } },
}

export const zones: Record<NileZoneId, { path: string; name: Text; livable: boolean }> = {
  valley: {
    path: 'M156 392 L190 392 L202 300 L196 258 L178 176 L166 136 L140 136 L150 182 L164 262 L166 304 Z',
    name: { ar: 'وادي النيل', en: 'Nile valley' },
    livable: true,
  },
  delta: {
    path: 'M152 128 L104 44 L196 44 Z',
    name: { ar: 'الدلتا', en: 'The Delta' },
    livable: true,
  },
  'west-desert': {
    path: 'M22 44 L102 44 L138 134 L148 182 L162 262 L164 304 L154 392 L22 392 Z',
    name: { ar: 'الصحراء الغربية', en: 'Western Desert' },
    livable: false,
  },
  'east-desert': {
    path: 'M198 44 L214 62 L260 330 L282 392 L192 392 L204 300 L198 258 L180 176 L168 136 Z',
    name: { ar: 'الصحراء الشرقية', en: 'Eastern Desert' },
    livable: false,
  },
}
