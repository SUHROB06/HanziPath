import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { build, transform } from 'esbuild'
import { fileURLToPath } from 'node:url'

async function loadTypeScriptModule(relativePath) {
  const source = await readFile(new URL(relativePath, import.meta.url), 'utf8')
  const { code } = await transform(source, { loader: 'ts', format: 'esm', target: 'node18' })
  return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`)
}

async function loadBundledTypeScriptModule(relativePath) {
  const entryPoint = fileURLToPath(new URL(relativePath, import.meta.url))
  const { outputFiles } = await build({
    entryPoints: [entryPoint],
    bundle: true,
    write: false,
    platform: 'node',
    format: 'esm',
    target: 'node18',
  })
  return import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`)
}

const spaced = await loadTypeScriptModule('../src/data/spacedRepetition.ts')
const hsk30Distribution = await loadTypeScriptModule('../src/data/hsk30LevelDistribution.ts')
const officialAdvancedPool = Array.from({ length: 5623 }, (_, index) => ({
  sourceEntryKey: `hsk30-L7-${index}`,
  hanzi: `词${String(index).padStart(4, '0')}`,
  pinyin: `ci2 ${index}`,
  level30: 7,
}))
const advanced7 = hsk30Distribution.hsk30WordsForCourseLevel(officialAdvancedPool, 7)
const advanced8 = hsk30Distribution.hsk30WordsForCourseLevel(officialAdvancedPool, 8)
const advanced9 = hsk30Distribution.hsk30WordsForCourseLevel(officialAdvancedPool, 9)
assert.deepEqual([advanced7.length, advanced8.length, advanced9.length], [1875, 1874, 1874])
const advancedAssignments = [...advanced7, ...advanced8, ...advanced9]
assert.equal(advancedAssignments.length, 5623, 'all official combined-band entries must be assigned')
assert.equal(new Set(advancedAssignments.map(word => word.sourceEntryKey)).size, 5623, 'no advanced entry may be duplicated')
assert.deepEqual(
  new Set(advancedAssignments.map(word => word.sourceEntryKey)),
  new Set(officialAdvancedPool.map(word => word.sourceEntryKey)),
  'levels 7–9 must cover the complete official source pool',
)
assert.equal(hsk30Distribution.hsk30WordsForCourseLevel([
  { hanzi: '一级', pinyin: 'yi1', level30: 1 },
  { hanzi: '二级', pinyin: 'er4', level30: 2 },
], 1).length, 1, 'levels 1–6 keep their exact numeric membership')
const base = new Date('2026-11-17T10:00:00.000Z')

const firstGood = spaced.scheduleReview(undefined, 'good', base)
assert.equal(firstGood.repetitions, 1)
assert.equal(firstGood.intervalDays, 1)
assert.equal(Date.parse(firstGood.dueAt), base.getTime() + 86400000)

const secondGood = spaced.scheduleReview(firstGood, 'good', new Date(firstGood.dueAt))
assert.equal(secondGood.repetitions, 2)
assert.equal(secondGood.intervalDays, 3)

const again = spaced.scheduleReview(secondGood, 'again', base)
assert.equal(again.repetitions, 0)
assert.equal(again.lapses, 1)
assert.equal(Date.parse(again.dueAt), base.getTime() + 10 * 60 * 1000)

const easy = spaced.scheduleReview(secondGood, 'easy', base)
assert.ok(easy.easeFactor > secondGood.easeFactor)
assert.ok(easy.intervalDays > secondGood.intervalDays)

const due = spaced.dueReviewIds({
  due: { ...firstGood, dueAt: '2026-11-17T09:00:00.000Z' },
  future: { ...firstGood, dueAt: '2026-11-18T09:00:00.000Z' },
}, base)
assert.deepEqual(due, ['due'])

assert.equal(spaced.adaptiveDifficulty({}), 1)
const strongSchedule = Object.fromEntries(Array.from({ length: 5 }, (_, index) => [
  String(index),
  { ...firstGood, recentQualities: [5, 5, 5, 5, 5] },
]))
assert.equal(spaced.adaptiveDifficulty(strongSchedule), 3)

const lessonCards = await loadTypeScriptModule('../src/data/lessonCards.ts')
const lessonWords = Array.from({ length: 24 }, (_, index) => ({
  sourceEntryKey: `row-${index}`,
  hanzi: `词${index}`,
  pinyin: `ci2${index}`,
}))
const distinctLessonCards = lessonCards.uniqueLessonCards(lessonWords)
assert.equal(distinctLessonCards.length, 24, 'all 24 distinct lesson words must become cards')
const duplicateAliases = lessonCards.uniqueLessonCards([
  { sourceEntryKey: 'row-a', hanzi: '学习', pinyin: 'xué xí' },
  { sourceEntryKey: 'row-b', hanzi: '学习', pinyin: 'xuéxí' },
  { sourceEntryKey: 'row-c', hanzi: '学习', pinyin: 'xuéxí ' },
  { sourceEntryKey: 'row-d', hanzi: '银行', pinyin: 'yín háng' },
])
assert.deepEqual(duplicateAliases.map(word => word.hanzi), ['学习', '银行'])
assert.equal(lessonCards.uniqueLessonCards([
  { hanzi: '行', pinyin: 'xíng' },
  { hanzi: '行', pinyin: 'háng' },
]).length, 2, 'different pronunciations must remain distinct')
assert.equal(lessonCards.uniqueLessonCards(lessonWords).length, 24)

const curriculum = await loadTypeScriptModule('../src/data/curriculum.ts')
const hsk30Curriculum = await loadBundledTypeScriptModule('../src/data/hsk30Curriculum.ts')
const hsk30Lessons = hsk30Curriculum.hsk30LessonTemplates
const allLessonIds = new Set([
  ...curriculum.lessonTemplates.map(lesson => lesson.id),
  ...hsk30Lessons.map(lesson => lesson.id),
])
assert.equal(hsk30Lessons.length, 270, 'HSK 3.0 must contain 30 lessons for each of nine course stages')
assert.equal(new Set(hsk30Lessons.map(lesson => lesson.id)).size, 270, 'HSK 3.0 lesson IDs must be unique')
for (let level = 1; level <= 9; level += 1) {
  const levelLessons = hsk30Lessons.filter(lesson => lesson.level === level)
  assert.equal(levelLessons.length, 30, `HSK 3.0 level ${level} must contain 30 lessons`)
  assert.equal(new Set(levelLessons.map(lesson => lesson.chapter)).size, 10)
  for (let index = 0; index < levelLessons.length; index += 1) {
    const lesson = levelLessons[index]
    const chapter = Math.floor(index / 3) + 1
    const part = (index % 3) + 1
    assert.equal(lesson.chapter, chapter, `HSK 3.0 level ${level} chapter sequence must be contiguous`)
    assert.equal(lesson.part, part, `HSK 3.0 level ${level} parts must follow 1–3 in each chapter`)
    assert.equal(lesson.id, `hsk30-${level}-${chapter}-${part}`)
    assert.equal(lesson.officialLevelCategory, level <= 6 ? String(level) : '7-9')
    assert.ok(lesson.title && lesson.keywords.length > 0 && lesson.grammar?.pattern)
  }
}
const lessonVocabularyModule = await loadTypeScriptModule('../src/data/lessonVocabulary.ts')
const lessonVocabularyRows = lessonVocabularyModule.lessonVocabulary
for (let level = 1; level <= 9; level += 1) {
  const rowsForLevel = lessonVocabularyRows.filter(row => row.stage === level && row.systems.includes('3.0'))
  assert.ok(rowsForLevel.length > 0, `HSK 3.0 level ${level} must have authored teaching vocabulary`)
}
assert.ok(lessonVocabularyRows.every(row => row.hanzi && row.pinyin && row.ru && row.en && row.uz))
for (const row of lessonVocabularyRows) {
  for (const lessonId of row.lessonIds ?? []) {
    assert.ok(allLessonIds.has(lessonId), `lesson vocabulary references missing lesson ${lessonId}`)
  }
}
assert.equal(lessonCards.uniqueLessonCards([
  { hanzi: '西安', pinyin: 'xī ān' },
  { hanzi: '西安', pinyin: 'xī' + String.fromCharCode(39) + 'ān' },
]).length, 2, 'syllable boundaries must not be collapsed')

const lessonUnits = await loadTypeScriptModule('../src/data/lessonUnits.ts')
assert.equal(lessonUnits.isCourseMembershipEligible('unverified'), false)
assert.equal(lessonUnits.isCourseMembershipEligible('source_verified'), true)
assert.equal(lessonUnits.isCourseMembershipEligible('verified'), true)
assert.equal(lessonUnits.isCourseMembershipEligible(undefined), true)
for (const size of [15, 25, 26, 27, 28, 29, 30, 31, 40, 50, 51, 75, 76, 100, 101, 250, 251]) {
  const words = Array.from({ length: size }, (_, index) => ({ id: index }))
  const chunks = lessonUnits.splitLessonWords(words)
  assert.deepEqual(chunks.flat().map(word => word.id), words.map(word => word.id), `all ${size} words must be preserved in order`)
  assert.equal(new Set(chunks.flat().map(word => word.id)).size, size, `no word may be duplicated for pool size ${size}`)
  assert.ok(chunks.every(chunk => chunk.length <= 30), `no lesson may exceed 30 words for pool size ${size}`)
  if (size >= 31) {
    assert.ok(chunks.every(chunk => chunk.length >= 15 && chunk.length <= 25), `lesson blocks should contain 15–25 words for pool size ${size}`)
  }
}
assert.deepEqual(lessonUnits.splitLessonWords([]), [])
assert.equal(lessonUnits.splitLessonWords(Array.from({ length: 14 }, (_, index) => index)).length, 1)
assert.deepEqual(lessonUnits.splitLessonWords(Array.from({ length: 26 }, (_, index) => index)).map(chunk => chunk.length), [26])
assert.deepEqual(lessonUnits.splitLessonWords(Array.from({ length: 30 }, (_, index) => index)).map(chunk => chunk.length), [30])
assert.deepEqual(lessonUnits.splitLessonWords(Array.from({ length: 31 }, (_, index) => index)).map(chunk => chunk.length), [16, 15])

const personalQueue = await loadTypeScriptModule('../src/data/personalFlashcardQueue.ts')
const queueCards = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
assert.deepEqual(personalQueue.buildPersonalFlashcardQueue(queueCards, [], []).map(card => card.id), ['a', 'b', 'c'])
assert.deepEqual(personalQueue.buildPersonalFlashcardQueue(queueCards, [], ['a']).map(card => card.id), ['b', 'c', 'a'])
assert.deepEqual(personalQueue.buildPersonalFlashcardQueue(queueCards, ['b'], ['a', 'a']).map(card => card.id), ['c', 'a'])
assert.deepEqual(personalQueue.buildPersonalFlashcardQueue(queueCards, ['a', 'b', 'c'], []).map(card => card.id), [])

const examFormats = await loadTypeScriptModule('../src/data/examFormats.ts')
const legacy1 = examFormats.examFormat('2.0', 1)
assert.equal(examFormats.examQuestionCount(legacy1), 40)
assert.equal(legacy1.minutes, 40)
const legacy6 = examFormats.examFormat('2.0', 6)
assert.equal(examFormats.examQuestionCount(legacy6), 101)
assert.equal(legacy6.minutes, 140)
const newHsk1 = examFormats.examFormat('3.0', 1)
assert.equal(examFormats.examQuestionCount(newHsk1), 40)
const newHsk2 = examFormats.examFormat('3.0', 2)
assert.equal(examFormats.examQuestionCount(newHsk2), 60)
assert.equal(newHsk2.writing, 10)
const newHsk3 = examFormats.examFormat('3.0', 3)
assert.equal(examFormats.examQuestionCount(newHsk3), 70)
const newHsk4 = examFormats.examFormat('3.0', 4)
assert.equal(examFormats.examQuestionCount(newHsk4), 70)
const newHsk5 = examFormats.examFormat('3.0', 5)
assert.equal(examFormats.examQuestionCount(newHsk5), 72)
const newHsk6 = examFormats.examFormat('3.0', 6)
assert.equal(examFormats.examQuestionCount(newHsk6), 82)
const newHsk79 = examFormats.examFormat('3.0', 7)
assert.equal(examFormats.examQuestionCount(newHsk79), 91)
assert.equal(newHsk79.minutes, 200)

const listeningBank = await loadTypeScriptModule('../src/data/examListeningBank.ts')
assert.equal(new Set(listeningBank.examListeningBank.map(item => item.audio)).size, listeningBank.examListeningBank.length)
for (const item of listeningBank.examListeningBank) {
  assert.ok(item.options.includes(item.answer), 'each listening question must include its answer')
  assert.equal(new Set(item.options).size, item.options.length, 'listening distractors must be unique')
  assert.ok(item.audio.length > 8, 'dialogue and monologue audio should contain context')
}
for (let level = 1; level <= 6; level += 1) {
  assert.ok(listeningBank.examListeningBank.filter(item => item.level === level).length >= 3)
}

const progress = await loadTypeScriptModule('../src/data/learningProgress.ts')
const today = '2026-11-17'
const local = progress.emptyLearningProgress(today)
local.knownWords = ['a']
local.favoriteWordIds = ['a']
local.activityDays = [today]
local.completedLessonIds = ['lesson-a']
local.dailyTasks.done = [true, false, false]
local.dailyReviewCount = { date: today, count: 3 }
const remote = {
  knownWords: ['b'],
  favoriteWordIds: ['b'],
  activityDays: ['2026-11-16'],
  completedLessonIds: ['lesson-b'],
  dailyTasks: { date: today, done: [false, true, false] },
  dailyReviewCount: { date: today, count: 5 },
  examHistory: [
    { system: '2.0', level: 1, score: 18, total: 20, date: '2026-11-16T10:00:00.000Z' },
  ],
}
const merged = progress.mergeLearningProgress(local, remote, today)
assert.deepEqual(merged.knownWords.sort(), ['a', 'b'])

// A newly registered account must start from its own cloud snapshot, not
// inherit the previous account's browser-local progress.
const secondAccount = progress.mergeLearningProgress(
  progress.emptyLearningProgress(today),
  null,
  today,
)
assert.deepEqual(secondAccount.knownWords, [])
assert.deepEqual(secondAccount.favoriteWordIds, [])
assert.deepEqual(secondAccount.completedLessonIds, [])
assert.deepEqual(secondAccount.examHistory, [])
assert.deepEqual(secondAccount.reviewSchedule, {})
assert.deepEqual(merged.knownWords.sort(), ['a', 'b'])
assert.deepEqual(merged.completedLessonIds.sort(), ['lesson-a', 'lesson-b'])
assert.deepEqual(merged.dailyTasks.done, [true, true, false])
assert.equal(merged.dailyReviewCount.count, 5)
assert.equal(merged.examHistory.length, 1)

// Invalid or incomplete review records can arrive from stale local storage or
// older remote JSON. Keep the valid copy and discard records that would crash
// the review scheduler.
const validReview = spaced.scheduleReview(undefined, 'good', new Date('2026-11-17T10:00:00.000Z'))
const hardenedMerge = progress.mergeLearningProgress({
  ...progress.emptyLearningProgress(today),
  reviewSchedule: { keepLocal: validReview, invalidLocal: { dueAt: 'not-a-date' } },
}, {
  reviewSchedule: {
    keepLocal: { ...validReview, updatedAt: 'not-a-date' },
    keepRemote: validReview,
    invalidRemote: { ...validReview, recentQualities: null },
  },
}, today)
assert.deepEqual(Object.keys(hardenedMerge.reviewSchedule).sort(), ['keepLocal', 'keepRemote'])
assert.equal(hardenedMerge.reviewSchedule.keepLocal.updatedAt, validReview.updatedAt)
assert.deepEqual(spaced.dueReviewIds(hardenedMerge.reviewSchedule, new Date('2026-11-20T10:00:00.000Z')), ['keepLocal', 'keepRemote'])


// A successfully parsed localStorage/remote JSON value can still have the
// wrong shape. The merge must recover safely and keep only valid progress.
const malformedSnapshot = progress.mergeLearningProgress({
  ...progress.emptyLearningProgress(today),
  knownWords: ['local-word', 7, null],
  dailyTasks: null,
  dailyGoalWords: Number.NaN,
  dailyReviewCount: { date: today, count: Number.POSITIVE_INFINITY },
  examHistory: [
    { system: '2.0', level: 1, score: 8, total: 10, date: today },
    { system: 'unexpected', level: 1, score: 8, total: 10, date: today },
    { system: '2.0', level: 1, score: 80, total: 10, date: today },
    { system: '2.0', level: 1, score: 8, total: 10, date: 'bad-date' },
  ],
  reviewSchedule: [],
}, {
  knownWords: ['remote-word', {}, ''],
  dailyTasks: { date: today, done: ['yes', true] },
  dailyGoalWords: 1000,
  dailyReviewCount: { date: today, count: -4 },
  examHistory: [
    { system: '3.0', level: 2, score: 15, total: 20, date: '2026-11-16T10:00:00.000Z' },
    { system: '3.0', level: 2, score: 21, total: 20, date: today },
  ],
  reviewSchedule: 'not-an-object',
}, today)
assert.deepEqual(malformedSnapshot.knownWords.sort(), ['local-word', 'remote-word'])
assert.deepEqual(malformedSnapshot.dailyTasks.done, [false, true, false])
assert.equal(malformedSnapshot.dailyGoalWords, 100)
assert.equal(malformedSnapshot.dailyReviewCount.count, 0)
assert.equal(malformedSnapshot.examHistory.length, 2)
assert.deepEqual(malformedSnapshot.examHistory.map(item => item.system), ['2.0', '3.0'])
assert.deepEqual(malformedSnapshot.reviewSchedule, {})
const malformedLocalOnly = progress.mergeLearningProgress({
  ...progress.emptyLearningProgress(today),
  dailyTasks: null,
  examHistory: null,
  knownWords: null,
}, null, today)
assert.deepEqual(malformedLocalOnly.dailyTasks.done, [false, false, false])
assert.deepEqual(malformedLocalOnly.examHistory, [])
assert.deepEqual(malformedLocalOnly.knownWords, [])

const quality = await loadTypeScriptModule('../src/data/dictionaryQuality.ts')
const dataset = JSON.parse(await readFile(new URL('../public/vocabulary-review.json', import.meta.url), 'utf8'))
const entries = Array.isArray(dataset.entries) ? dataset.entries : []
const audit = quality.auditDictionaryEntries(entries)
assert.equal(audit.rows, 11147)
assert.equal(audit.uniqueEntries, 11105)
assert.equal(audit.duplicateRowsCollapsed, 42)
assert.equal(audit.pinyinWithoutTone, 18)
assert.equal(audit.missingExamples, 11147)

const duplicateMerge = quality.mergeDictionaryEntries([
  { sourceEntryKey: 'legacy-a', hanzi: '好', pinyin: 'hǎo', ru: 'хороший', en: 'good', uz: 'yaxshi', level20: 1, level30: 1 },
  { sourceEntryKey: 'legacy-b', hanzi: '好', pinyin: 'hǎo ', ru: 'хорошо', en: 'well', uz: 'yaxshi', level20: null, level30: 5 },
])
assert.equal(duplicateMerge.length, 1)
assert.deepEqual(duplicateMerge[0].level20Memberships, [1])
assert.deepEqual(duplicateMerge[0].level30Memberships, [1, 5])
assert.match(duplicateMerge[0].ru, /хороший \/ хорошо/)
assert.deepEqual(duplicateMerge[0].legacyIds.sort(), ['dictionary:好|hǎo', 'legacy-a', 'legacy-b'])
const differentTones = quality.mergeDictionaryEntries([
  { hanzi: '行', pinyin: 'xíng', ru: 'идти', en: 'to walk', uz: 'yurmoq', level20: 1, level30: null },
  { hanzi: '行', pinyin: 'háng', ru: 'ряд; строка', en: 'row; line', uz: 'qator', level20: null, level30: 2 },
])
assert.equal(differentTones.length, 2)
const numberedPinyinDuplicates = quality.mergeDictionaryEntries([
  { hanzi: '实在', pinyin: 'shízài', pinyinNum: 'shi2zai4', ru: 'на самом деле', en: 'really', uz: 'haqiqatan' },
  { hanzi: '实在', pinyin: 'shí zài', pinyinNum: 'shi2zai4', ru: 'действительно', en: 'indeed', uz: 'darhaqiqat' },
])
assert.equal(numberedPinyinDuplicates.length, 1)
assert.match(numberedPinyinDuplicates[0].ru, /на самом деле \/ действительно/)

const missing = Object.fromEntries(['hanzi', 'pinyin', 'ru', 'en', 'uz'].map(key => [
  key,
  entries.filter(entry => !String(entry[key] ?? '').trim()).length,
]))
const unverified = entries.filter(entry => entry.membershipStatus !== 'verified').length

console.log('Learning logic, lesson-card uniqueness, HSK formats, listening bank and dictionary tests passed.')
console.log(JSON.stringify({
  dictionaryAudit: audit,
  missingCoreFields: missing,
  unverifiedMemberships: unverified,
}, null, 2))
