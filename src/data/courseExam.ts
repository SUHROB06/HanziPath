export type ExamLessonWord = {
  hanzi: string
  pinyin: string
  gloss: string
  example?: string
  exampleGloss?: string
}

export type ExamSentence = {
  hanzi: string
  pinyin: string
  meaning: string
}

export type ExamLesson = {
  id: string
  title: string
  words: ExamLessonWord[]
  sentences?: ExamSentence[]
}

export type CourseExamQuestion = {
  section: 'listening' | 'reading'
  part: number
  prompt: string
  options: string[]
  answer: string
  audio?: string
  pinyin?: string
  explanation?: string
}

type Locale = 'ru' | 'en' | 'uz'
type Item = { word: ExamLessonWord; lessonTitle: string }
type Spoken = ExamSentence & { lessonTitle: string }

const text = {
  ru: {
    judge: (pinyin: string, claim: string) => `Прослушай «${pinyin}» и реши, верно ли значение «${claim}».`,
    hearHanzi: 'Прослушай слово и выбери иероглифы.',
    hearSentence: 'Прослушай фразу и выбери её значение.',
    hearWord: 'Прослушай фразу и выбери слово, которое в ней есть.',
    hearMeaning: 'Прослушай слово и выбери значение.',
    hearPinyin: 'Прослушай слово и выбери пиньинь.',
    readGloss: (hanzi: string) => `Прочитай и выбери значение: ${hanzi}`,
    cloze: (sentence: string) => `Выбери слово для пропуска: ${sentence}`,
    readWordInSentence: (sentence: string, hanzi: string) => `Прочитай фразу «${sentence}» и выбери значение слова ${hanzi}.`,
    glossToHanzi: (gloss: string) => `Какие иероглифы соответствуют значению «${gloss}»?`,
    readPinyin: (hanzi: string) => `Выбери пиньинь для ${hanzi}.`,
    readJudge: (hanzi: string, claim: string) => `Верно ли, что ${hanzi} значит «${claim}»?`,
  },
  en: {
    judge: (pinyin: string, claim: string) => `Listen to “${pinyin}” and decide whether “${claim}” is the right meaning.`,
    hearHanzi: 'Listen and choose the characters.',
    hearSentence: 'Listen to the sentence and choose its meaning.',
    hearWord: 'Listen and choose the word you hear in the sentence.',
    hearMeaning: 'Listen and choose the meaning.',
    hearPinyin: 'Listen and choose the pinyin.',
    readGloss: (hanzi: string) => `Read and choose the meaning: ${hanzi}`,
    cloze: (sentence: string) => `Choose the word for the blank: ${sentence}`,
    readWordInSentence: (sentence: string, hanzi: string) => `Read “${sentence}” and choose the meaning of ${hanzi}.`,
    glossToHanzi: (gloss: string) => `Which characters match “${gloss}”?`,
    readPinyin: (hanzi: string) => `Choose the pinyin for ${hanzi}.`,
    readJudge: (hanzi: string, claim: string) => `Is it true that ${hanzi} means “${claim}”?`,
  },
  uz: {
    judge: (pinyin: string, claim: string) => `«${pinyin}»ni tinglang: «${claim}» ma’nosi to‘g‘rimi?`,
    hearHanzi: 'So‘zni tinglang va ierogliflarni tanlang.',
    hearSentence: 'Gapni tinglang va ma’nosini tanlang.',
    hearWord: 'Gapni tinglang va undagi so‘zni tanlang.',
    hearMeaning: 'So‘zni tinglang va ma’nosini tanlang.',
    hearPinyin: 'So‘zni tinglang va pinyinni tanlang.',
    readGloss: (hanzi: string) => `O‘qing va ma’noni tanlang: ${hanzi}`,
    cloze: (sentence: string) => `Bo‘sh joy uchun so‘zni tanlang: ${sentence}`,
    readWordInSentence: (sentence: string, hanzi: string) => `«${sentence}» gapini o‘qing va ${hanzi} so‘zining ma’nosini tanlang.`,
    glossToHanzi: (gloss: string) => `«${gloss}» ma’nosiga qaysi ierogliflar mos?`,
    readPinyin: (hanzi: string) => `${hanzi} uchun pinyinni tanlang.`,
    readJudge: (hanzi: string, claim: string) => `${hanzi} «${claim}» degani to‘g‘rimi?`,
  },
} as const

function shuffle<T>(items: T[], seed: number): T[] {
  const result = [...items]
  let value = seed >>> 0
  for (let index = result.length - 1; index > 0; index -= 1) {
    value = (value * 1664525 + 1013904223) >>> 0
    const swap = value % (index + 1)
    ;[result[index], result[swap]] = [result[swap], result[index]]
  }
  return result
}

function partNumber(questionIndex: number, sections: number[]): number {
  let remaining = questionIndex
  for (let index = 0; index < sections.length; index += 1) {
    remaining -= sections[index]
    if (remaining < 0) return index + 1
  }
  return Math.max(sections.length, 1)
}

function uniqueOptions(answer: string, candidates: string[], seed: number, count = 4): string[] | null {
  const choices = [...new Set(candidates.map(item => item.trim()).filter(item => item && item !== answer))]
  if (choices.length < count - 1) return null
  return shuffle([answer, ...shuffle(choices, seed).slice(0, count - 1)], seed + 17)
}

function orderedItems(lessons: ExamLesson[], seed: number): Item[] {
  const seen = new Set<string>()
  const heads: Item[] = []
  const rest: Item[] = []
  for (const lesson of lessons) {
    const words = lesson.words.filter(word => {
      const hanzi = word.hanzi.trim()
      const gloss = word.gloss.trim()
      if (!hanzi || !gloss || !word.pinyin.trim() || seen.has(hanzi)) return false
      seen.add(hanzi)
      return true
    })
    if (!words.length) continue
    heads.push({ word: words[0], lessonTitle: lesson.title })
    rest.push(...words.slice(1).map(word => ({ word, lessonTitle: lesson.title })))
  }
  return [...heads, ...shuffle(rest, seed)]
}

function exampleSentence(word: ExamLessonWord, allowed: Set<string>): string | null {
  const hanzi = word.example?.replace(/\s+/g, ' ').trim() ?? ''
  if (!hanzi || !hanzi.includes(word.hanzi) || hanzi.length > 56) return null
  for (const char of hanzi) {
    if (/\p{Script=Han}/u.test(char) && !allowed.has(char)) return null
  }
  const blanked = hanzi.replace(word.hanzi, '____')
  if (blanked === hanzi) return null
  return hanzi
}

export function buildCourseExam(input: {
  listening: number
  listeningParts: number[]
  reading: number
  readingParts: number[]
  lessons: ExamLesson[]
  locale: Locale
  seed: number
}): { questions: CourseExamQuestion[]; usedHanzi: string[] } | null {
  const copy = text[input.locale]
  const items = orderedItems(input.lessons, input.seed)
  if (items.length < input.listening + input.reading) return null
  const levelCharacters = new Set(input.lessons.flatMap(lesson => lesson.words.flatMap(word => [...word.hanzi])))
  const glosses = items.map(item => item.word.gloss)
  const hanzis = items.map(item => item.word.hanzi)
  const pinyins = items.map(item => item.word.pinyin)
  const spoken: Spoken[] = input.lessons.flatMap(lesson => (lesson.sentences ?? []).flatMap(sentence => {
    const hanzi = sentence.hanzi.trim()
    const meaning = sentence.meaning.trim()
    const pinyin = sentence.pinyin.trim()
    if (!hanzi || !meaning || !pinyin) return []
    return [{ hanzi, pinyin, meaning, lessonTitle: lesson.title }]
  }))
  const spokenMeanings = spoken.map(sentence => sentence.meaning)
  const usedPrompts = new Set<string>()
  const usedHanzi = new Set<string>()
  const usedLessons = new Set<string>()
  const usedSentences = new Set<string>()

  const make = (
    section: 'listening' | 'reading',
    part: number,
    item: Item,
    prompt: string,
    options: string[] | null,
    answer: string,
    extra: { audio?: string; pinyin?: string; lessonTitle?: string } = {},
  ): CourseExamQuestion | null => {
    const signature = `${prompt}\n${extra.audio ?? ''}\n${answer}`
    if (!options || options.length < 2 || !options.includes(answer) || new Set(options).size !== options.length) return null
    if (usedPrompts.has(signature)) return null
    const lessonTitle = extra.lessonTitle ?? item.lessonTitle
    return {
      section,
      part,
      prompt,
      options,
      answer,
      audio: extra.audio,
      pinyin: extra.pinyin ?? item.word.pinyin,
      explanation: `${lessonTitle} · ${item.word.hanzi} · ${item.word.pinyin} · ${item.word.gloss}`,
    }
  }

  const claimFor = (word: ExamLessonWord, index: number) => {
    const truthful = index % 3 !== 2
    const other = items.find(candidate => candidate.word.hanzi !== word.hanzi && candidate.word.gloss !== word.gloss)
    return truthful || !other ? word.gloss : other.word.gloss
  }

  const peekSentence = (lessonTitle: string): Spoken | null => (
    spoken.find(sentence => !usedSentences.has(sentence.hanzi) && sentence.lessonTitle === lessonTitle)
    ?? spoken.find(sentence => !usedSentences.has(sentence.hanzi))
    ?? null
  )

  const listeningQuestion = (part: number, item: Item, index: number, preferRich: boolean): CourseExamQuestion | null => {
    const { word } = item
    const seed = input.seed + index * 97
    const sentence = exampleSentence(word, levelCharacters)
    if (part === 1) {
      const claim = claimFor(word, index)
      return make('listening', part, item, copy.judge(word.pinyin, claim), ['对', '错'], claim === word.gloss ? '对' : '错', { audio: word.hanzi })
    }
    if (part === 2) {
      return make('listening', part, item, copy.hearHanzi, uniqueOptions(word.hanzi, hanzis, seed), word.hanzi, { audio: word.hanzi })
    }
    if (part === 3 && sentence) {
      return make('listening', part, item, copy.hearWord, uniqueOptions(word.hanzi, hanzis, seed), word.hanzi, { audio: sentence })
    }
    if (part === 4) {
      const line = input.locale === 'ru' ? peekSentence(item.lessonTitle) : null
      const english = input.locale === 'en' && sentence && word.exampleGloss?.trim()
        ? { hanzi: sentence, pinyin: word.pinyin, meaning: word.exampleGloss.trim(), lessonTitle: item.lessonTitle }
        : null
      const lineOrEnglish = line ?? english
      if (lineOrEnglish && !usedSentences.has(lineOrEnglish.hanzi)) {
        const built = make(
          'listening',
          part,
          item,
          copy.hearSentence,
          uniqueOptions(lineOrEnglish.meaning, [...spokenMeanings, ...glosses], seed),
          lineOrEnglish.meaning,
          { audio: lineOrEnglish.hanzi, pinyin: lineOrEnglish.pinyin, lessonTitle: lineOrEnglish.lessonTitle },
        )
        if (built) {
          usedSentences.add(lineOrEnglish.hanzi)
          return built
        }
      }
    }
    if (preferRich) return null
    if (part === 3) {
      return make('listening', part, item, copy.hearMeaning, uniqueOptions(word.gloss, glosses, seed), word.gloss, { audio: word.hanzi })
    }
    return make('listening', part, item, copy.hearPinyin, uniqueOptions(word.pinyin, pinyins, seed), word.pinyin, { audio: word.hanzi })
  }

  const readingQuestion = (part: number, item: Item, index: number, preferRich: boolean): CourseExamQuestion | null => {
    const { word } = item
    const seed = input.seed + 5000 + index * 97
    const sentence = exampleSentence(word, levelCharacters)
    if (part === 1) {
      return make('reading', part, item, copy.readGloss(word.hanzi), uniqueOptions(word.gloss, glosses, seed), word.gloss)
    }
    if (part === 2 && sentence) {
      return make('reading', part, item, copy.cloze(sentence.replace(word.hanzi, '____')), uniqueOptions(word.hanzi, hanzis, seed), word.hanzi)
    }
    if (part === 3 && sentence) {
      return make('reading', part, item, copy.readWordInSentence(sentence, word.hanzi), uniqueOptions(word.gloss, glosses, seed), word.gloss)
    }
    if (part === 4) {
      return make('reading', part, item, copy.glossToHanzi(word.gloss), uniqueOptions(word.hanzi, hanzis, seed), word.hanzi)
    }
    if (preferRich) return null
    if (part === 3) {
      const claim = claimFor(word, index + 1)
      return make('reading', part, item, copy.readJudge(word.hanzi, claim), ['对', '错'], claim === word.gloss ? '对' : '错')
    }
    return make('reading', part, item, copy.readPinyin(word.hanzi), uniqueOptions(word.pinyin, pinyins, seed), word.pinyin)
  }

  const placedTitles: string[] = []
  const fill = (
    section: 'listening' | 'reading',
    count: number,
    parts: number[],
    queue: Item[],
    build: (part: number, item: Item, index: number, preferRich: boolean) => CourseExamQuestion | null,
  ): CourseExamQuestion[] | null => {
    const pending = [...queue]
    const questions: CourseExamQuestion[] = []
    const fails = new Map<string, number>()
    const limit = count * (queue.length + 5)
    let guard = 0
    while (questions.length < count && pending.length && guard < limit) {
      guard += 1
      const item = pending.shift()
      if (!item || usedHanzi.has(item.word.hanzi)) continue
      const part = partNumber(questions.length, parts)
      const attemptKey = `${part}:${item.word.hanzi}`
      const failedBefore = fails.get(attemptKey) ?? 0
      const question = build(part, item, questions.length, failedBefore < 1)
      if (!question) {
        const failed = failedBefore + 1
        fails.set(attemptKey, failed)
        if (failed < 2) pending.push(item)
        continue
      }
      usedPrompts.add(`${question.prompt}\n${question.audio ?? ''}\n${question.answer}`)
      usedHanzi.add(item.word.hanzi)
      usedLessons.add(item.lessonTitle)
      placedTitles.push(item.lessonTitle)
      questions.push({ ...question, section })
    }
    return questions.length === count ? questions : null
  }

  const listening = fill('listening', input.listening, input.listeningParts, items, listeningQuestion)
  if (!listening) return null
  const reading = fill('reading', input.reading, input.readingParts, items.filter(item => !usedHanzi.has(item.word.hanzi)), readingQuestion)
  if (!reading) return null
  const questions = [...listening, ...reading]
  const firstOfLesson = new Map<string, Item>()
  for (const item of items) {
    if (!firstOfLesson.has(item.lessonTitle)) firstOfLesson.set(item.lessonTitle, item)
  }
  for (const [title, head] of firstOfLesson) {
    if (usedLessons.has(title) || usedHanzi.has(head.word.hanzi)) continue
    const counts = new Map<string, number>()
    for (const placed of placedTitles) counts.set(placed, (counts.get(placed) ?? 0) + 1)
    const index = placedTitles.findIndex(placed => (counts.get(placed) ?? 0) > 1)
    if (index < 0) break
    const current = questions[index]
    const build = current.section === 'listening' ? listeningQuestion : readingQuestion
    const replacement = build(current.part, head, index + questions.length, true)
      ?? build(current.part, head, index + questions.length, false)
    if (!replacement) continue
    usedPrompts.add(`${replacement.prompt}\n${replacement.audio ?? ''}\n${replacement.answer}`)
    usedHanzi.add(head.word.hanzi)
    usedLessons.add(title)
    questions[index] = { ...replacement, section: current.section }
    placedTitles[index] = title
  }
  if (usedLessons.size < Math.min(firstOfLesson.size, questions.length)) return null
  return { questions, usedHanzi: [...usedHanzi] }
}
