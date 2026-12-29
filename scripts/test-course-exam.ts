import assert from 'node:assert/strict'
import { buildCourseExam, type ExamLesson } from '../src/data/courseExam.ts'

const lessons: ExamLesson[] = Array.from({ length: 7 }, (_, lessonIndex) => ({
  id: `lesson-${lessonIndex + 1}`,
  title: `Урок ${lessonIndex + 1}`,
  sentences: [{
    hanzi: `今天我们学习第${lessonIndex + 1}课。`,
    pinyin: `Jīntiān wǒmen xuéxí dì ${lessonIndex + 1} kè.`,
    meaning: `Сегодня мы изучаем урок ${lessonIndex + 1}.`,
  }],
  words: Array.from({ length: 8 }, (_, wordIndex) => {
    const number = lessonIndex * 8 + wordIndex
    return {
      hanzi: `词${number}`,
      pinyin: `ci${number}`,
      gloss: `значение ${number}`,
      example: `词${number}。`,
    }
  }),
}))

const paper = buildCourseExam({
  listening: 20,
  listeningParts: [5, 5, 5, 5],
  reading: 20,
  readingParts: [5, 5, 5, 5],
  lessons,
  locale: 'ru',
  seed: 7,
})

assert.ok(paper)
assert.equal(paper.questions.length, 40)
assert.equal(new Set(paper.questions.map(question => `${question.prompt}\n${question.audio ?? ''}\n${question.answer}`)).size, 40)
assert.equal(new Set(paper.usedHanzi).size, 40)
const testedHanzi = paper.questions.map(question => question.explanation?.split(' · ')[1])
assert.equal(new Set(testedHanzi).size, 40)
const parts = paper.questions.filter(question => question.section === 'listening').map(question => question.part)
assert.deepEqual(parts, [...Array(5).fill(1), ...Array(5).fill(2), ...Array(5).fill(3), ...Array(5).fill(4)])
for (const question of paper.questions) {
  assert.equal(new Set(question.options).size, question.options.length)
  assert.ok(question.options.includes(question.answer))
}
const covered = new Set(paper.questions.map(question => question.explanation?.split(' · ')[0]))
assert.equal(covered.size, 7)
assert.equal(paper.questions.filter(question => question.prompt.includes('верно ли значение')).length, 5)
assert.equal(paper.questions.filter(question => question.prompt === 'Прослушай фразу и выбери слово, которое в ней есть.').length, 5)
assert.equal(paper.questions.filter(question => question.prompt === 'Прослушай фразу и выбери её значение.').length, 5)
assert.equal(paper.questions.filter(question => question.prompt.startsWith('Выбери слово для пропуска')).length, 5)
assert.equal(paper.questions.filter(question => question.prompt.includes('и выбери значение слова')).length, 5)
assert.equal(paper.questions.filter(question => question.section === 'listening' && question.part === 2 && question.prompt === 'Прослушай слово и выбери иероглифы.').length, 5)

const bare: ExamLesson[] = lessons.map(lesson => ({
  ...lesson,
  sentences: [],
  words: lesson.words.map(word => ({ ...word, example: undefined })),
}))
const fallbackPaper = buildCourseExam({
  listening: 20,
  listeningParts: [5, 5, 5, 5],
  reading: 20,
  readingParts: [5, 5, 5, 5],
  lessons: bare,
  locale: 'ru',
  seed: 3,
})
assert.ok(fallbackPaper)
assert.equal(fallbackPaper.questions.length, 40)
assert.equal(new Set(fallbackPaper.usedHanzi).size, 40)
assert.equal(fallbackPaper.questions.filter(question => question.section === 'listening' && question.part === 3 && question.prompt === 'Прослушай слово и выбери значение.').length, 5)
assert.equal(fallbackPaper.questions.filter(question => question.section === 'listening' && question.part === 4 && question.prompt === 'Прослушай слово и выбери пиньинь.').length, 5)
assert.equal(fallbackPaper.questions.filter(question => question.prompt === 'Прослушай слово и выбери иероглифы.').length, 5)

const tooSmall = buildCourseExam({
  listening: 20,
  listeningParts: [5, 5, 5, 5],
  reading: 20,
  readingParts: [5, 5, 5, 5],
  lessons: lessons.slice(0, 1),
  locale: 'ru',
  seed: 1,
})
assert.equal(tooSmall, null)

const falsePaper = buildCourseExam({
  listening: 12,
  listeningParts: [12],
  reading: 0,
  readingParts: [],
  lessons,
  locale: 'ru',
  seed: 9,
})
assert.ok(falsePaper)
const falseClaims = falsePaper.questions
  .filter(question => question.answer === '错')
  .map(question => question.prompt.match(/значение «([^»]+)»/)?.[1])
  .filter((claim): claim is string => Boolean(claim))
assert.ok(falseClaims.length >= 3)
assert.ok(new Set(falseClaims).size >= 3, `false claims collapsed: ${falseClaims.join(' | ')}`)

const spreadLessons: ExamLesson[] = Array.from({ length: 12 }, (_, lessonIndex) => ({
  id: `spread-${lessonIndex + 1}`,
  title: `Урок ${lessonIndex + 1}`,
  words: Array.from({ length: 3 }, (_, wordIndex) => {
    const number = lessonIndex * 3 + wordIndex
    return { hanzi: `字${number}`, pinyin: `zi${number}`, gloss: `значение ${number}`, example: `字${number}。` }
  }),
}))
const spread = buildCourseExam({
  listening: 4,
  listeningParts: [4],
  reading: 4,
  readingParts: [4],
  lessons: spreadLessons,
  locale: 'en',
  seed: 2,
})
assert.ok(spread)
const spreadTitles = new Set(spread.questions.map(question => question.explanation?.split(' · ')[0]))
assert.equal(spreadTitles.has('Урок 1'), true)
assert.equal(spreadTitles.has('Урок 12'), true)
assert.equal(new Set(spread.usedHanzi).size, spread.questions.length)

const skilled = buildCourseExam({
  listening: 8,
  listeningParts: [4, 4],
  reading: 8,
  readingParts: [4, 4],
  writing: 6,
  writingParts: [5, 1],
  translation: 2,
  translationParts: [2],
  speaking: 2,
  speakingParts: [2],
  lessons,
  locale: 'ru',
  seed: 4,
  system: '3.0',
  level: 7,
})
assert.ok(skilled)
assert.equal(skilled.questions.length, 26)
assert.equal(skilled.questions.filter(question => question.section === 'writing').length, 6)
assert.equal(skilled.questions.filter(question => question.section === 'translation').length, 2)
assert.equal(skilled.questions.filter(question => question.section === 'speaking').length, 2)
const skilledHanzi = skilled.questions.map(question => question.explanation?.split(' · ')[1]).filter(Boolean)
assert.equal(new Set(skilledHanzi).size, skilledHanzi.length)
const skilledSignatures = skilled.questions.map(question => `${question.prompt}\n${question.answer}`)
assert.equal(new Set(skilledSignatures).size, skilled.questions.length)

const formats = [
  { listening: 20, listeningParts: [5, 5, 5, 5], reading: 20, readingParts: [5, 5, 5, 5], writing: 0, writingParts: [], translation: 0, translationParts: [], speaking: 0, speakingParts: [], system: '2.0' as const, level: 1 },
  { listening: 35, listeningParts: [10, 10, 10, 5], reading: 25, readingParts: [5, 5, 5, 10], writing: 0, writingParts: [], translation: 0, translationParts: [], speaking: 0, speakingParts: [], system: '2.0' as const, level: 2 },
  { listening: 40, listeningParts: [10, 10, 10, 10], reading: 30, readingParts: [10, 10, 10], writing: 10, writingParts: [5, 5], translation: 0, translationParts: [], speaking: 0, speakingParts: [], system: '2.0' as const, level: 3 },
  { listening: 45, listeningParts: [10, 15, 20], reading: 40, readingParts: [10, 10, 20], writing: 15, writingParts: [10, 5], translation: 0, translationParts: [], speaking: 0, speakingParts: [], system: '2.0' as const, level: 4 },
  { listening: 45, listeningParts: [20, 25], reading: 45, readingParts: [15, 10, 20], writing: 10, writingParts: [8, 2], translation: 0, translationParts: [], speaking: 0, speakingParts: [], system: '2.0' as const, level: 5 },
  { listening: 50, listeningParts: [15, 15, 20], reading: 50, readingParts: [10, 10, 10, 20], writing: 1, writingParts: [1], translation: 0, translationParts: [], speaking: 0, speakingParts: [], system: '2.0' as const, level: 6 },
  { listening: 20, listeningParts: [5, 5, 5, 5], reading: 20, readingParts: [5, 5, 5, 5], writing: 0, writingParts: [], translation: 0, translationParts: [], speaking: 0, speakingParts: [], system: '3.0' as const, level: 1 },
  { listening: 25, listeningParts: [5, 10, 10], reading: 25, readingParts: [5, 5, 10, 5], writing: 10, writingParts: [5, 5], translation: 0, translationParts: [], speaking: 0, speakingParts: [], system: '3.0' as const, level: 2 },
  { listening: 30, listeningParts: [10, 10, 10], reading: 30, readingParts: [10, 10, 10], writing: 10, writingParts: [5, 5], translation: 0, translationParts: [], speaking: 0, speakingParts: [], system: '3.0' as const, level: 3 },
  { listening: 32, listeningParts: [14, 18], reading: 32, readingParts: [10, 15, 7], writing: 6, writingParts: [5, 1], translation: 0, translationParts: [], speaking: 0, speakingParts: [], system: '3.0' as const, level: 4 },
  { listening: 35, listeningParts: [19, 16], reading: 35, readingParts: [10, 10, 15], writing: 2, writingParts: [1, 1], translation: 0, translationParts: [], speaking: 0, speakingParts: [], system: '3.0' as const, level: 5 },
  { listening: 40, listeningParts: [8, 20, 12], reading: 40, readingParts: [10, 10, 20], writing: 2, writingParts: [1, 1], translation: 0, translationParts: [], speaking: 0, speakingParts: [], system: '3.0' as const, level: 6 },
  { listening: 40, listeningParts: [10, 12, 18], reading: 40, readingParts: [21, 5, 14], writing: 2, writingParts: [1, 1], translation: 4, translationParts: [2, 2], speaking: 5, speakingParts: [1, 3, 1], system: '3.0' as const, level: 7 },
]
const bank: ExamLesson[] = Array.from({ length: 30 }, (_, lessonIndex) => ({
  id: `bank-${lessonIndex + 1}`,
  title: `Блок ${lessonIndex + 1}`,
  sentences: [{ hanzi: `这是第${lessonIndex + 1}课。`, pinyin: `zhè shì dì ${lessonIndex + 1} kè`, meaning: `Это урок ${lessonIndex + 1}.` }],
  words: Array.from({ length: 8 }, (_, wordIndex) => {
    const number = lessonIndex * 8 + wordIndex
    return { hanzi: `词${number}`, pinyin: `ci${number}`, gloss: `значение ${number}`, example: `词${number}。`, exampleGloss: `пример ${number}` }
  }),
}))
for (const format of formats) {
  const total = format.listening + format.reading + format.writing + format.translation + format.speaking
  const levelPaper = buildCourseExam({ ...format, lessons: bank, locale: 'ru', seed: 21 })
  assert.ok(levelPaper, `${format.system}:${format.level} did not build`)
  assert.equal(levelPaper.questions.length, total, `${format.system}:${format.level} count`)
  const signatures = levelPaper.questions.map(question => `${question.prompt}\n${question.audio ?? ''}\n${question.answer}`)
  assert.equal(new Set(signatures).size, total, `${format.system}:${format.level} duplicate question`)
  const hanzi = levelPaper.questions.map(question => question.explanation?.split(' · ')[1]).filter(Boolean)
  assert.equal(new Set(hanzi).size, hanzi.length, `${format.system}:${format.level} duplicate word`)
  assert.equal(levelPaper.coveredLessons, Math.min(30, total), `${format.system}:${format.level} coverage`)
}

console.log('Course exam checks passed.')
