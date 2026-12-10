import type { Activity } from '@/domain/types'

/** Interactive teaching activities the agent can choose between. */
const activityList: Activity[] = [
  {
    id: 'pizza-builder',
    conceptId: 'fraction-meaning',
    level: 'standard',
    targets: ['swap-num-den', 'part-to-part'],
    title: { ar: 'اصنع كسر البيتزا', en: 'Build the pizza fraction' },
    narration: {
      ar: 'هيا نصنع ثلاثة أثمان! أولًا قسّم البيتزا إلى ثماني قطع متساوية، هذا هو المقام. ثم اختر ثلاث قطع، هذا هو البسط.',
      en: "Let's build three eighths! First cut the pizza into 8 equal slices: that's the denominator. Then pick 3 slices: that's the numerator.",
    },
    minAge: 8,
    reviewedByEducator: true,
    config: { kind: 'pizza-builder', target: { n: 3, d: 8 }, showLabels: false },
  },
  {
    id: 'pizza-builder-simple',
    conceptId: 'fraction-meaning',
    level: 'simplified',
    targets: ['swap-num-den'],
    title: { ar: 'ربع البيتزا', en: 'A quarter of the pizza' },
    narration: {
      ar: 'لنبدأ بخطوة أصغر. قسّم البيتزا إلى أربع قطع متساوية، ثم اختر قطعة واحدة. انظر كيف يتغير الرقم السفلي والعلوي.',
      en: "Let's take a smaller step. Cut the pizza into 4 equal slices, then pick 1. Watch how the bottom and top numbers change.",
    },
    minAge: 7,
    reviewedByEducator: true,
    config: { kind: 'pizza-builder', target: { n: 1, d: 4 }, showLabels: true },
  },
  {
    id: 'equal-parts-sort',
    conceptId: 'equal-parts',
    level: 'simplified',
    targets: ['part-to-part', 'unequal-parts'],
    title: { ar: 'القسمة العادلة', en: 'Fair shares' },
    narration: {
      ar: 'قبل الكسور نتذكر القسمة العادلة. اختر كل الأشكال المقسومة إلى أجزاء متساوية تمامًا.',
      en: 'Before fractions, remember fair shares. Pick every shape that is cut into exactly equal parts.',
    },
    minAge: 7,
    reviewedByEducator: true,
    config: { kind: 'equal-parts-sort' },
  },
  {
    id: 'nile-journey',
    conceptId: 'nile-flow',
    level: 'standard',
    targets: ['nile-flows-south', 'direction-confusion'],
    title: { ar: 'رحلة قطرة ماء', en: 'Journey of a water drop' },
    narration: {
      ar: 'أنت قطرة ماء في النيل! اضغط على المدن بالترتيب الذي تمر به من الجنوب إلى الشمال حتى تصل إلى البحر.',
      en: 'You are a drop of Nile water! Tap the cities in the order you pass them, from south to north, until you reach the sea.',
    },
    minAge: 8,
    reviewedByEducator: true,
    config: {
      kind: 'nile-journey',
      stops: ['aswan', 'luxor', 'cairo', 'delta'],
      showArrows: false,
    },
  },
  {
    id: 'nile-journey-simple',
    conceptId: 'map-directions',
    level: 'simplified',
    targets: ['nile-flows-south', 'direction-confusion'],
    title: { ar: 'البوصلة والنهر', en: 'The compass and the river' },
    narration: {
      ar: 'انظر إلى البوصلة: الشمال في الأعلى. الأسهم تُريك طريق الماء. اضغط على أسوان أولًا ثم القاهرة.',
      en: 'Look at the compass: north is at the top. The arrows show the water’s path. Tap Aswan first, then Cairo.',
    },
    minAge: 7,
    reviewedByEducator: true,
    config: { kind: 'nile-journey', stops: ['aswan', 'cairo'], showArrows: true },
  },
  {
    id: 'nile-life-map',
    conceptId: 'nile-life',
    level: 'standard',
    targets: ['people-everywhere', 'nile-only-travel'],
    title: { ar: 'ابنِ قرية جديدة', en: 'Build new villages' },
    narration: {
      ar: 'القرى تحتاج إلى ماء للشرب وأرض خصبة للزراعة. اضغط على الخريطة لتبني ثلاث قرى في أفضل الأماكن.',
      en: 'Villages need water to drink and fertile land to farm. Tap the map to build three villages in the best places.',
    },
    minAge: 8,
    reviewedByEducator: true,
    config: {
      kind: 'nile-life-map',
      zones: ['valley', 'delta', 'west-desert', 'east-desert'],
      villagesNeeded: 3,
    },
  },
  {
    id: 'nile-life-map-simple',
    conceptId: 'nile-life',
    level: 'simplified',
    targets: ['people-everywhere', 'nile-only-travel'],
    title: { ar: 'أين الماء؟', en: 'Where is the water?' },
    narration: {
      ar: 'أين يمكن أن ينمو القمح؟ اضغط على المكان الذي فيه ماء لتبني قرية واحدة.',
      en: 'Where can wheat grow? Tap the place that has water to build one village.',
    },
    minAge: 7,
    reviewedByEducator: true,
    config: { kind: 'nile-life-map', zones: ['valley', 'west-desert'], villagesNeeded: 1 },
  },
]

export const activities: Record<string, Activity> = Object.fromEntries(
  activityList.map((activity) => [activity.id, activity]),
)
