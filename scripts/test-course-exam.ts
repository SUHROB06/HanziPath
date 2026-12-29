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

console.log('Course exam checks passed.')
