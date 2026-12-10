import type {
  Concept,
  ConceptId,
  Misconception,
  MisconceptionId,
  Subject,
  SubjectId,
} from '@/domain/types'

export const subjects: Record<SubjectId, Subject> = {
  math: { id: 'math', title: { ar: 'الرياضيات', en: 'Mathematics' } },
  social: { id: 'social', title: { ar: 'الدراسات الاجتماعية', en: 'Social Studies' } },
}

export const concepts: Record<ConceptId, Concept> = {
  'equal-parts': {
    id: 'equal-parts',
    subject: 'math',
    title: { ar: 'الأجزاء المتساوية', en: 'Equal parts' },
  },
  'fraction-meaning': {
    id: 'fraction-meaning',
    subject: 'math',
    title: { ar: 'معنى الكسر', en: 'What a fraction means' },
    prerequisiteId: 'equal-parts',
  },
  'compare-fractions': {
    id: 'compare-fractions',
    subject: 'math',
    title: { ar: 'مقارنة الكسور', en: 'Comparing fractions' },
    prerequisiteId: 'fraction-meaning',
  },
  'map-directions': {
    id: 'map-directions',
    subject: 'social',
    title: { ar: 'الاتجاهات على الخريطة', en: 'Directions on a map' },
  },
  'nile-flow': {
    id: 'nile-flow',
    subject: 'social',
    title: { ar: 'رحلة مياه النيل', en: 'How the Nile flows' },
    prerequisiteId: 'map-directions',
  },
  'nile-life': {
    id: 'nile-life',
    subject: 'social',
    title: { ar: 'الحياة على ضفاف النيل', en: 'Life along the Nile' },
    prerequisiteId: 'nile-flow',
  },
}

export const misconceptions: Record<MisconceptionId, Misconception> = {
  'swap-num-den': {
    id: 'swap-num-den',
    conceptId: 'fraction-meaning',
    label: { ar: 'يبدّل البسط والمقام', en: 'Swaps numerator and denominator' },
    kidHint: {
      ar: 'الرقم السفلي يخبرنا بعدد الأجزاء المتساوية، والرقم العلوي يخبرنا بعدد الأجزاء التي أخذناها.',
      en: 'The bottom number says how many equal pieces there are. The top number says how many we took.',
    },
    kidNote: {
      ar: 'كنت أحيانًا تبدّل الرقم العلوي والسفلي، وتدرّبنا على ذلك معًا.',
      en: 'Sometimes you swapped the top and bottom numbers. We practised it together.',
    },
    keywords: ['numerator', 'denominator', 'top', 'bottom', 'بسط', 'مقام'],
  },
  'part-to-part': {
    id: 'part-to-part',
    conceptId: 'fraction-meaning',
    label: {
      ar: 'يقارن الجزء بالجزء الباقي بدل الكل',
      en: 'Compares part to the remaining part, not to the whole',
    },
    kidHint: {
      ar: 'عُدّ كل القطع معًا، الملوّنة وغير الملوّنة. هذا هو الرقم السفلي.',
      en: 'Count all the pieces, shaded and not shaded. That is the bottom number.',
    },
    kidNote: {
      ar: 'كنت تعدّ القطع الباقية فقط بدل كل القطع، والآن أصبحت تعدّ الكل.',
      en: 'You used to count only the leftover pieces instead of all of them.',
    },
    keywords: ['whole', 'all parts', 'total', 'الكل', 'الواحد الصحيح'],
  },
  'unequal-parts': {
    id: 'unequal-parts',
    conceptId: 'equal-parts',
    label: { ar: 'يقبل أجزاء غير متساوية', en: 'Accepts unequal parts as fractions' },
    kidHint: {
      ar: 'في الكسور، يجب أن تكون كل القطع متساوية تمامًا.',
      en: 'In fractions, every piece must be exactly the same size.',
    },
    kidNote: {
      ar: 'تعلّمنا أن القطع يجب أن تكون متساوية، مثل القسمة العادلة.',
      en: 'We learned that pieces must be equal, like a fair share.',
    },
    keywords: ['equal', 'fair share', 'متساوية', 'عادلة'],
  },
  'nile-flows-south': {
    id: 'nile-flows-south',
    conceptId: 'nile-flow',
    label: { ar: 'يعتقد أن النيل يجري نحو الجنوب', en: 'Thinks the Nile flows south' },
    kidHint: {
      ar: 'يبدأ النيل في مصر من الجنوب عند أسوان، ويجري نحو الشمال حتى البحر المتوسط.',
      en: 'The Nile starts in the south near Aswan and travels north to the Mediterranean Sea.',
    },
    kidNote: {
      ar: 'كنت تظن أن النيل يجري نحو الجنوب، والآن عرفت أنه يجري نحو الشمال.',
      en: 'You thought the Nile goes south. Now you know it travels north.',
    },
    keywords: ['north', 'south', 'flow', 'source', 'mouth', 'شمال', 'جنوب', 'منبع', 'مصب'],
  },
  'direction-confusion': {
    id: 'direction-confusion',
    conceptId: 'map-directions',
    label: { ar: 'يخلط بين اتجاهات الخريطة', en: 'Mixes up map directions' },
    kidHint: {
      ar: 'على الخريطة: الشمال في الأعلى، والجنوب في الأسفل، والشرق يمينًا، والغرب يسارًا.',
      en: 'On a map, north is up, south is down, east is right and west is left.',
    },
    kidNote: {
      ar: 'تدرّبنا على البوصلة: الشمال دائمًا في أعلى الخريطة.',
      en: 'We practised the compass: north is always at the top of the map.',
    },
    keywords: ['compass', 'direction', 'map', 'بوصلة', 'اتجاهات'],
  },
  'people-everywhere': {
    id: 'people-everywhere',
    conceptId: 'nile-life',
    label: {
      ar: 'يظن أن السكان موزعون بالتساوي في مصر',
      en: 'Thinks people live evenly across Egypt',
    },
    kidHint: {
      ar: 'يعيش الناس قرب الماء. الصحراء ليس فيها ماء يكفي للزراعة.',
      en: 'People live close to water. The desert does not have enough water for farms.',
    },
    kidNote: {
      ar: 'عرفت أن معظم المصريين يعيشون حول النيل وفي الدلتا.',
      en: 'You found out most Egyptians live along the Nile and in the Delta.',
    },
    keywords: ['population', 'settlement', 'desert', 'valley', 'سكان', 'صحراء', 'وادي'],
  },
  'nile-only-travel': {
    id: 'nile-only-travel',
    conceptId: 'nile-life',
    label: {
      ar: 'يرى النيل للتنقل فقط وليس للزراعة',
      en: 'Sees the Nile only as a road for boats',
    },
    kidHint: {
      ar: 'النيل ليس للمراكب فقط. ماؤه وطميه يجعلان الأرض صالحة لزراعة القمح والخضروات.',
      en: 'The Nile is not only for boats. Its water and rich soil let farmers grow wheat and vegetables.',
    },
    kidNote: {
      ar: 'اكتشفت أن النيل يعطينا الماء والطمي للزراعة، وليس طريقًا للمراكب فقط.',
      en: 'You discovered the Nile gives water and soil for farming, not just a road for boats.',
    },
    keywords: ['agriculture', 'farming', 'silt', 'irrigation', 'زراعة', 'طمي', 'ري'],
  },
}
