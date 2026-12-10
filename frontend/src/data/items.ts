import type { AssessmentItem, Choice, Fraction, MisconceptionId, Text } from '@/domain/types'

const frac = (id: string, n: number, d: number, misconceptionId?: MisconceptionId): Choice => ({
  id,
  content: { kind: 'fraction', value: { n, d } satisfies Fraction },
  misconceptionId,
})

const text = (id: string, value: Text, misconceptionId?: MisconceptionId): Choice => ({
  id,
  content: { kind: 'text', text: value },
  misconceptionId,
})

/** Synthetic assessment items, each distractor tagged with the misconception it reveals. */
const itemList: AssessmentItem[] = [
  // ---- Fractions --------------------------------------------------------------------
  {
    id: 'frac-diag-pizza',
    conceptId: 'fraction-meaning',
    role: 'diagnostic',
    difficulty: 1,
    context: 'food',
    prompt: {
      ar: 'قُسمت البيتزا إلى ٨ قطع متساوية، وأكلنا القطع الملوّنة. ما الكسر الذي أكلناه؟',
      en: 'The pizza is cut into 8 equal slices and we ate the coloured ones. What fraction did we eat?',
    },
    visual: { type: 'pie', parts: 8, shaded: 3 },
    choices: [frac('a', 3, 8), frac('b', 8, 3, 'swap-num-den'), frac('c', 3, 5, 'part-to-part')],
    correctChoiceId: 'a',
    reviewedByEducator: true,
  },
  {
    id: 'frac-check-football',
    conceptId: 'fraction-meaning',
    role: 'check',
    difficulty: 2,
    context: 'football',
    prompt: {
      ar: 'قُسم ملعب الكرة إلى ٦ أجزاء متساوية، ودهنّا جزأين باللون الأخضر. ما الكسر الملوّن؟',
      en: 'A football pitch is split into 6 equal parts and 2 parts are painted green. What fraction is painted?',
    },
    visual: { type: 'bar', parts: 6, shaded: 2 },
    choices: [frac('a', 6, 2, 'swap-num-den'), frac('b', 2, 6), frac('c', 2, 4, 'part-to-part')],
    correctChoiceId: 'b',
    reviewedByEducator: true,
  },
  {
    id: 'frac-check-animals',
    conceptId: 'fraction-meaning',
    role: 'check',
    difficulty: 2,
    context: 'animals',
    prompt: {
      ar: 'حديقة الأرانب مقسمة إلى ٥ أحواض متساوية، وأكلت الأرانب جزرَ حوضين. ما الكسر الذي أُكل؟',
      en: 'The rabbit garden has 5 equal beds and the rabbits ate the carrots in 2 of them. What fraction was eaten?',
    },
    visual: { type: 'bar', parts: 5, shaded: 2 },
    choices: [frac('a', 2, 3, 'part-to-part'), frac('b', 5, 2, 'swap-num-den'), frac('c', 2, 5)],
    correctChoiceId: 'c',
    reviewedByEducator: true,
  },
  {
    id: 'frac-check-food',
    conceptId: 'fraction-meaning',
    role: 'check',
    difficulty: 1,
    context: 'food',
    prompt: {
      ar: 'لوح الشوكولاتة فيه ٤ قطع متساوية، وأكلت قطعة واحدة. ما الكسر الذي أكلته؟',
      en: 'A chocolate bar has 4 equal pieces and you ate 1. What fraction did you eat?',
    },
    visual: { type: 'bar', parts: 4, shaded: 1 },
    choices: [frac('a', 1, 4), frac('b', 4, 1, 'swap-num-den'), frac('c', 1, 3, 'part-to-part')],
    correctChoiceId: 'a',
    reviewedByEducator: true,
  },

  // ---- The Nile's journey ------------------------------------------------------------
  {
    id: 'nile-diag-direction',
    conceptId: 'nile-flow',
    role: 'diagnostic',
    difficulty: 1,
    prompt: {
      ar: 'في أي اتجاه تجري مياه النيل داخل مصر؟',
      en: 'Which way does the Nile water flow inside Egypt?',
    },
    visual: { type: 'compass' },
    choices: [
      text('a', { ar: 'من الشمال إلى الجنوب', en: 'From north to south' }, 'nile-flows-south'),
      text('b', { ar: 'من الجنوب إلى الشمال', en: 'From south to north' }),
      text('c', { ar: 'من الشرق إلى الغرب', en: 'From east to west' }, 'direction-confusion'),
    ],
    correctChoiceId: 'b',
    reviewedByEducator: true,
  },
  {
    id: 'nile-check-boat',
    conceptId: 'nile-flow',
    role: 'check',
    difficulty: 2,
    context: 'animals',
    prompt: {
      ar: 'بطة صغيرة تطفو على النيل عند أسوان ولا تسبح. إلى أين ستحملها المياه؟',
      en: 'A little duck floats on the Nile at Aswan without swimming. Where will the water carry it?',
    },
    choices: [
      text('a', { ar: 'نحو القاهرة في الشمال', en: 'Toward Cairo, in the north' }),
      text(
        'b',
        { ar: 'نحو السودان في الجنوب', en: 'Toward Sudan, in the south' },
        'nile-flows-south',
      ),
      text(
        'c',
        { ar: 'نحو البحر الأحمر في الشرق', en: 'Toward the Red Sea, in the east' },
        'direction-confusion',
      ),
    ],
    correctChoiceId: 'a',
    reviewedByEducator: true,
  },
  {
    id: 'nile-check-mouth',
    conceptId: 'nile-flow',
    role: 'check',
    difficulty: 2,
    prompt: { ar: 'أين ينتهي نهر النيل؟', en: 'Where does the Nile end?' },
    choices: [
      text('a', { ar: 'في البحر الأحمر', en: 'In the Red Sea' }, 'direction-confusion'),
      text('b', { ar: 'عند أسوان', en: 'At Aswan' }, 'nile-flows-south'),
      text('c', { ar: 'في البحر المتوسط', en: 'In the Mediterranean Sea' }),
    ],
    correctChoiceId: 'c',
    reviewedByEducator: true,
  },
  {
    id: 'nile-check-football',
    conceptId: 'nile-flow',
    role: 'check',
    difficulty: 3,
    context: 'football',
    prompt: {
      ar: 'فريق كرة يسافر بمركب مع تيار النيل من الأقصر بلا مجاديف. أي مدينة سيصل إليها أولًا؟',
      en: 'A football team rides a boat with the Nile current from Luxor, no oars. Which city do they reach first?',
    },
    choices: [
      text('a', { ar: 'أسوان', en: 'Aswan' }, 'nile-flows-south'),
      text('b', { ar: 'القاهرة', en: 'Cairo' }),
      text(
        'c',
        { ar: 'الغردقة على البحر الأحمر', en: 'Hurghada on the Red Sea' },
        'direction-confusion',
      ),
    ],
    correctChoiceId: 'b',
    reviewedByEducator: true,
  },

  // ---- Life along the Nile -----------------------------------------------------------
  {
    id: 'life-diag-where',
    conceptId: 'nile-life',
    role: 'diagnostic',
    difficulty: 1,
    prompt: { ar: 'أين يعيش معظم سكان مصر؟', en: 'Where do most people in Egypt live?' },
    choices: [
      text(
        'a',
        { ar: 'في كل مكان بالتساوي', en: 'Everywhere, evenly spread' },
        'people-everywhere',
      ),
      text('b', { ar: 'حول النيل وفي الدلتا', en: 'Along the Nile and in the Delta' }),
      text(
        'c',
        { ar: 'في وسط الصحراء الغربية', en: 'In the middle of the Western Desert' },
        'people-everywhere',
      ),
    ],
    correctChoiceId: 'b',
    reviewedByEducator: true,
  },
  {
    id: 'life-check-wheat',
    conceptId: 'nile-life',
    role: 'check',
    difficulty: 2,
    context: 'food',
    prompt: {
      ar: 'لماذا يزرع الفلاحون القمح قرب النيل؟',
      en: 'Why do farmers grow wheat near the Nile?',
    },
    choices: [
      text(
        'a',
        { ar: 'لأن المراكب تنقل القمح فقط', en: 'Only because boats carry the wheat' },
        'nile-only-travel',
      ),
      text('b', {
        ar: 'لأن النيل يعطي الحقول الماء والطمي',
        en: 'Because the Nile gives the fields water and silt',
      }),
      text(
        'c',
        { ar: 'لأن الصحراء مليئة بالماء', en: 'Because the desert is full of water' },
        'people-everywhere',
      ),
    ],
    correctChoiceId: 'b',
    reviewedByEducator: true,
  },
  {
    id: 'life-check-farm',
    conceptId: 'nile-life',
    role: 'check',
    difficulty: 2,
    context: 'animals',
    prompt: {
      ar: 'تريد عائلة بناء مزرعة للأبقار والدجاج. أين أفضل مكان؟',
      en: 'A family wants to build a farm for cows and chickens. Where is the best place?',
    },
    choices: [
      text('a', { ar: 'في الدلتا قرب فرع النيل', en: 'In the Delta, near a Nile branch' }),
      text(
        'b',
        { ar: 'في وسط الصحراء الشرقية', en: 'In the middle of the Eastern Desert' },
        'people-everywhere',
      ),
      text(
        'c',
        { ar: 'على مركب في وسط النيل', en: 'On a boat in the middle of the Nile' },
        'nile-only-travel',
      ),
    ],
    correctChoiceId: 'a',
    reviewedByEducator: true,
  },
  {
    id: 'life-check-gift',
    conceptId: 'nile-life',
    role: 'check',
    difficulty: 3,
    prompt: {
      ar: 'قيل قديمًا «مصر هبة النيل». ماذا أعطى النيل المصريين؟',
      en: 'People say "Egypt is the gift of the Nile". What did the Nile give Egyptians?',
    },
    choices: [
      text('a', { ar: 'طريقًا للمراكب فقط', en: 'Only a road for boats' }, 'nile-only-travel'),
      text('b', { ar: 'الماء والتربة الخصبة والطعام', en: 'Water, fertile soil and food' }),
      text('c', { ar: 'صحراء واسعة للسكن', en: 'A wide desert to live in' }, 'people-everywhere'),
    ],
    correctChoiceId: 'b',
    reviewedByEducator: true,
  },
]

export const items: Record<string, AssessmentItem> = Object.fromEntries(
  itemList.map((item) => [item.id, item]),
)
