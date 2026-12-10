import type { CurriculumChunk } from '@/domain/types'

/**
 * Synthetic, illustrative curriculum excerpts. They imitate the shape of lesson-level chunks
 * (grade, subject, objective, edition, page) that the real pipeline will extract from Ministry
 * textbooks with PyMuPDF. They are NOT quotations from any textbook.
 */
const mathBook = {
  ar: 'رياضيات الصف الرابع (نسخة تجريبية)',
  en: 'Grade 4 Mathematics (demo edition)',
}
const socialBook = {
  ar: 'دراسات اجتماعية الصف الرابع (نسخة تجريبية)',
  en: 'Grade 4 Social Studies (demo edition)',
}

export const curriculum: CurriculumChunk[] = [
  {
    id: 'math-4-u5-p42',
    subject: 'math',
    grade: 4,
    conceptIds: ['equal-parts'],
    objective: { ar: 'يميّز الأجزاء المتساوية', en: 'Recognise equal parts of a whole' },
    text: {
      ar: 'نقسم الشكل إلى أجزاء متساوية إذا كان لكل جزء المساحة نفسها. القسمة العادلة تعني أن يحصل كل فرد على جزء مساوٍ للآخر.',
      en: 'A shape is split into equal parts when every part has the same area. A fair share means each person gets a part the same size as everyone else.',
    },
    source: { book: mathBook, edition: '2025/2026', page: 42 },
    keywords: ['equal', 'fair share', 'same size', 'متساوية', 'عادلة'],
  },
  {
    id: 'math-4-u5-p44',
    subject: 'math',
    grade: 4,
    conceptIds: ['fraction-meaning'],
    objective: { ar: 'يقرأ الكسر ويكتبه', en: 'Read and write a fraction' },
    text: {
      ar: 'الكسر يتكون من بسط ومقام. المقام (الرقم السفلي) هو عدد الأجزاء المتساوية التي قُسم إليها الواحد الصحيح، والبسط (الرقم العلوي) هو عدد الأجزاء المأخوذة.',
      en: 'A fraction has a numerator and a denominator. The denominator (bottom number) is how many equal parts the whole is split into; the numerator (top number) is how many parts are taken.',
    },
    source: { book: mathBook, edition: '2025/2026', page: 44 },
    keywords: ['numerator', 'denominator', 'top', 'bottom', 'بسط', 'مقام'],
  },
  {
    id: 'math-4-u5-p45',
    subject: 'math',
    grade: 4,
    conceptIds: ['fraction-meaning'],
    objective: { ar: 'يربط الكسر بالواحد الصحيح', en: 'Relate a fraction to the whole' },
    text: {
      ar: 'عند كتابة الكسر نعدّ كل أجزاء الواحد الصحيح، الملوّنة وغير الملوّنة، ونكتب العدد في المقام.',
      en: 'When writing a fraction we count all parts of the whole, shaded and unshaded, and write that number as the denominator.',
    },
    source: { book: mathBook, edition: '2025/2026', page: 45 },
    keywords: ['whole', 'all parts', 'total', 'الكل', 'الواحد الصحيح'],
  },
  {
    id: 'math-4-u5-p48',
    subject: 'math',
    grade: 4,
    conceptIds: ['compare-fractions'],
    objective: {
      ar: 'يقارن كسرين لهما المقام نفسه',
      en: 'Compare fractions with the same denominator',
    },
    text: {
      ar: 'إذا تساوى المقامان فالكسر الأكبر هو صاحب البسط الأكبر.',
      en: 'When two fractions share a denominator, the one with the larger numerator is larger.',
    },
    source: { book: mathBook, edition: '2025/2026', page: 48 },
    keywords: ['compare', 'larger', 'smaller', 'مقارنة'],
  },
  {
    id: 'soc-4-u1-p12',
    subject: 'social',
    grade: 4,
    conceptIds: ['map-directions'],
    objective: {
      ar: 'يحدد الاتجاهات الأصلية على الخريطة',
      en: 'Find the main directions on a map',
    },
    text: {
      ar: 'الاتجاهات الأصلية أربعة: الشمال والجنوب والشرق والغرب. يكون الشمال عادةً في أعلى الخريطة.',
      en: 'There are four main directions: north, south, east and west. North is usually at the top of a map.',
    },
    source: { book: socialBook, edition: '2025/2026', page: 12 },
    keywords: ['compass', 'direction', 'map', 'north', 'بوصلة', 'اتجاهات'],
  },
  {
    id: 'soc-4-u2-p27',
    subject: 'social',
    grade: 4,
    conceptIds: ['nile-flow'],
    objective: { ar: 'يتتبع مجرى نهر النيل في مصر', en: 'Trace the course of the Nile in Egypt' },
    text: {
      ar: 'يدخل نهر النيل مصر من الجنوب عند أسوان، ويجري نحو الشمال مارًّا بالأقصر والقاهرة، ثم يتفرع في الدلتا ويصب في البحر المتوسط.',
      en: 'The Nile enters Egypt in the south at Aswan and flows north past Luxor and Cairo, then branches out in the Delta and flows into the Mediterranean Sea.',
    },
    source: { book: socialBook, edition: '2025/2026', page: 27 },
    keywords: ['north', 'south', 'flow', 'source', 'mouth', 'شمال', 'جنوب', 'منبع', 'مصب'],
  },
  {
    id: 'soc-4-u2-p30',
    subject: 'social',
    grade: 4,
    conceptIds: ['nile-life'],
    objective: { ar: 'يربط بين النيل وتوزيع السكان', en: 'Link the Nile to where people live' },
    text: {
      ar: 'يعيش معظم سكان مصر في وادي النيل والدلتا، لأن الماء متوفر للشرب والزراعة، بينما تقل المياه في الصحراء.',
      en: 'Most people in Egypt live in the Nile valley and the Delta, where water for drinking and farming is available; the desert has little water.',
    },
    source: { book: socialBook, edition: '2025/2026', page: 30 },
    keywords: ['population', 'settlement', 'desert', 'valley', 'سكان', 'صحراء', 'وادي'],
  },
  {
    id: 'soc-4-u2-p31',
    subject: 'social',
    grade: 4,
    conceptIds: ['nile-life'],
    objective: { ar: 'يوضح أهمية النيل للزراعة', en: 'Explain why the Nile matters for farming' },
    text: {
      ar: 'يحمل النيل الماء والطمي الذي يجعل التربة خصبة، فيزرع الفلاحون القمح والقطن والخضروات على ضفافه.',
      en: 'The Nile brings water and silt that make the soil fertile, so farmers grow wheat, cotton and vegetables along its banks.',
    },
    source: { book: socialBook, edition: '2025/2026', page: 31 },
    keywords: ['agriculture', 'farming', 'silt', 'irrigation', 'زراعة', 'طمي', 'ري'],
  },
]
