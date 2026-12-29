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

export type CourseExamSection = 'listening' | 'reading' | 'writing' | 'translation' | 'speaking'

export type CourseExamQuestion = {
  section: CourseExamSection
  part: number
  prompt: string
  options: string[]
  answer: string
  audio?: string
  pinyin?: string
  explanation?: string
  manualReview?: boolean
}

type Locale = 'ru' | 'en' | 'uz'
type Item = { word: ExamLessonWord; lessonTitle: string }
type Spoken = ExamSentence & { lessonTitle: string }
type Skill = 'choose' | 'write' | 'reorder' | 'sentence' | 'essay' | 'summary' | 'translate-to' | 'translate-from' | 'speak'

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
    chooseHanzi: (pinyin: string, gloss: string) => `Выбери иероглифы для ${pinyin} («${gloss}»).`,
    writeHanzi: (pinyin: string, gloss: string) => `Запиши иероглифами: ${pinyin} («${gloss}»).`,
    reorder: (pieces: string) => `Составь фразу из частей: ${pieces}`,
    sentence: (cue: string) => `Составь законченное предложение со словом ${cue}.`,
    essay: (title: string, support: string) => `Напиши связный текст по теме «${title}». Опора: ${support}`,
    summary: (source: string) => `Кратко передай главную мысль своими словами: «${source}»`,
    translateTo: (meaning: string) => `Передай по-китайски смысл: «${meaning}»`,
    translateFrom: (hanzi: string) => `Переведи фразу: ${hanzi}`,
    speak: (meaning: string) => `Ответь вслух по теме, затем запиши ключевые мысли: ${meaning}`,
    reorderCheck: 'Самопроверка: части стоят в том же порядке, что и фраза урока.',
    sentenceCheck: 'Самопроверка: предложение раскрывает смысл слова и грамматически закончено.',
    essayCheck: 'Самопроверка: тема раскрыта, текст связный, грамматика и опора использованы точно.',
    summaryCheck: 'Самопроверка: сохранён смысл, без дословного копирования.',
    translateCheck: (sample: string) => `Ориентир для самопроверки: ${sample}`,
    speakCheck: (sample: string, pinyin: string) => `Самопроверка: ответ по теме и с ясной структурой. Пример: ${sample} (${pinyin}).`,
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
    chooseHanzi: (pinyin: string, gloss: string) => `Choose the characters for ${pinyin} (“${gloss}”).`,
    writeHanzi: (pinyin: string, gloss: string) => `Write the characters for ${pinyin} (“${gloss}”).`,
    reorder: (pieces: string) => `Rebuild the sentence from these parts: ${pieces}`,
    sentence: (cue: string) => `Write a complete sentence using ${cue}.`,
    essay: (title: string, support: string) => `Write a coherent text about “${title}”. Use this line as support: ${support}`,
    summary: (source: string) => `Summarize the main idea in your own words: “${source}”`,
    translateTo: (meaning: string) => `Express this meaning in Chinese: “${meaning}”`,
    translateFrom: (hanzi: string) => `Translate this sentence: ${hanzi}`,
    speak: (meaning: string) => `Answer aloud, then write your key points: ${meaning}`,
    reorderCheck: 'Self-check: the parts follow the lesson sentence.',
    sentenceCheck: 'Self-check: the sentence uses the word and is grammatically complete.',
    essayCheck: 'Self-check: stay on topic, keep the text connected, and use the support line accurately.',
    summaryCheck: 'Self-check: keep the meaning without copying the sentence word for word.',
    translateCheck: (sample: string) => `Reference for self-review: ${sample}`,
    speakCheck: (sample: string, pinyin: string) => `Self-check: stay on topic and keep a clear structure. Example: ${sample} (${pinyin}).`,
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
    chooseHanzi: (pinyin: string, gloss: string) => `${pinyin} («${gloss}») uchun ierogliflarni tanlang.`,
    writeHanzi: (pinyin: string, gloss: string) => `${pinyin} («${gloss}») ni ierogliflar bilan yozing.`,
    reorder: (pieces: string) => `Berilgan bo‘laklardan gap tuzing: ${pieces}`,
    sentence: (cue: string) => `${cue} so‘zi bilan to‘liq gap tuzing.`,
    essay: (title: string, support: string) => `«${title}» mavzusida bog‘liq matn yozing. Tayanch: ${support}`,
    summary: (source: string) => `Asosiy mazmunni o‘z so‘zingiz bilan qisqacha yozing: «${source}»`,
    translateTo: (meaning: string) => `Quyidagi ma’noni xitoy tilida ifodalang: «${meaning}»`,
    translateFrom: (hanzi: string) => `Gapni tarjima qiling: ${hanzi}`,
    speak: (meaning: string) => `Javobni ovoz chiqarib ayting, so‘ng asosiy fikrlarni yozing: ${meaning}`,
    reorderCheck: 'O‘zini tekshirish: bo‘laklar dars gapidagi tartibda turadi.',
    sentenceCheck: 'O‘zini tekshirish: gap so‘z ma’nosini ochadi va grammatik jihatdan tugallangan.',
    essayCheck: 'O‘zini tekshirish: mavzu yoritilgan, matn izchil, tayanch aniq ishlatilgan.',
    summaryCheck: 'O‘zini tekshirish: mazmun saqlangan, gap so‘zma-so‘z ko‘chirilmagan.',
    translateCheck: (sample: string) => `O‘zini tekshirish uchun namuna: ${sample}`,
    speakCheck: (sample: string, pinyin: string) => `O‘zini tekshirish: javob mavzuga mos va tuzilishi aniq. Namuna: ${sample} (${pinyin}).`,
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

function lessonGroups(lessons: ExamLesson[]): Item[][] {
  const seen = new Set<string>()
  const groups: Item[][] = []
  for (const lesson of lessons) {
    const words = lesson.words.filter(word => {
      const hanzi = word.hanzi.trim()
      const gloss = word.gloss.trim()
      if (!hanzi || !gloss || !word.pinyin.trim() || seen.has(hanzi)) return false
      seen.add(hanzi)
      return true
    })
    if (!words.length) continue
    groups.push(words.map(word => ({ word, lessonTitle: lesson.title })))
  }
  return groups
}

function orderedItems(lessons: ExamLesson[], seed: number, slots: number): Item[] {
  const groups = lessonGroups(lessons)
  let featured = groups
  let restGroups: Item[][] = []
  if (groups.length > slots && slots > 1) {
    const picked = new Set<number>()
    for (let step = 0; step < slots; step += 1) {
      let index = Math.round((step * (groups.length - 1)) / (slots - 1))
      if (picked.has(index)) {
        let cursor = index + 1
        while (cursor < groups.length && picked.has(cursor)) cursor += 1
        if (cursor >= groups.length) {
          cursor = index - 1
          while (cursor >= 0 && picked.has(cursor)) cursor -= 1
        }
        index = cursor
      }
      if (index < 0 || picked.has(index)) continue
      picked.add(index)
    }
    featured = [...picked].sort((a, b) => a - b).map(index => groups[index])
    restGroups = groups.filter((_, index) => !picked.has(index))
  }
  const heads = featured.map(group => group[0])
  const rest = [
    ...featured.flatMap(group => group.slice(1)),
    ...restGroups.flatMap(group => group),
  ]
  return [...heads, ...shuffle(rest, seed)]
}

function exampleSentence(word: ExamLessonWord, allowed: Set<string>): string | null {
  const hanzi = word.example?.replace(/\s+/g, ' ').trim() ?? ''
  if (!hanzi || !hanzi.includes(word.hanzi) || hanzi.length > 56) return null
  for (const char of hanzi) {
    if (/\p{Script=Han}/u.test(char) && !allowed.has(char)) return null
  }
  if (hanzi.replace(word.hanzi, '____') === hanzi) return null
  return hanzi
}

function splitSentence(sentence: string, vocabulary: string[]): string[] {
  const cleaned = sentence.replace(/[，。！？、,.!?]/g, '')
  const known = [...new Set(vocabulary.filter(Boolean))].sort((left, right) => right.length - left.length)
  const parts: string[] = []
  let position = 0
  while (position < cleaned.length) {
    const match = known.find(entry => cleaned.startsWith(entry, position))
    if (match) {
      parts.push(match)
      position += match.length
    } else {
      parts.push(cleaned[position])
      position += 1
    }
  }
  return parts.length >= 3 ? parts : Array.from(cleaned)
}

function skillFor(system: '2.0' | '3.0', level: number, section: CourseExamSection, index: number): Skill {
  if (section === 'translation') return index % 2 === 0 ? 'translate-to' : 'translate-from'
  if (section === 'speaking') return 'speak'
  if (system === '3.0' && level === 2) return index < 5 ? 'choose' : 'write'
  if (system === '3.0' && level === 3) return index < 5 ? 'write' : 'sentence'
  if (system === '3.0' && level === 4) return index < 5 ? 'sentence' : 'essay'
  if (system === '3.0' && level === 5) return index === 0 ? 'sentence' : 'essay'
  if (system === '3.0' && level === 6) return index === 0 ? 'summary' : 'essay'
  if (system === '3.0' && level >= 7) return 'essay'
  if (system === '2.0' && level === 3) return index < 5 ? 'write' : 'reorder'
  if (system === '2.0' && level === 4) return index < 10 ? 'reorder' : 'sentence'
  if (system === '2.0' && level === 5) return index < 8 ? 'reorder' : 'essay'
  return 'essay'
}

export function buildCourseExam(input: {
  listening: number
  listeningParts: number[]
  reading: number
  readingParts: number[]
  writing?: number
  writingParts?: number[]
  translation?: number
  translationParts?: number[]
  speaking?: number
  speakingParts?: number[]
  lessons: ExamLesson[]
  locale: Locale
  seed: number
  system?: '2.0' | '3.0'
  level?: number
  familiarHanzi?: string[]
}): { questions: CourseExamQuestion[]; usedHanzi: string[]; lessonCount: number; coveredLessons: number } | null {
  const copy = text[input.locale]
  const objectiveCount = input.listening + input.reading
  const items = orderedItems(input.lessons, input.seed, objectiveCount)
  if (items.length < objectiveCount) return null
  const levelCharacters = new Set(input.lessons.flatMap(lesson => lesson.words.flatMap(word => [...word.hanzi])))
  for (const char of input.familiarHanzi ?? []) levelCharacters.add(char)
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
  const falseClaimUses = new Map<string, number>()

  const make = (
    section: CourseExamSection,
    part: number,
    item: Item,
    prompt: string,
    options: string[] | null,
    answer: string,
    extra: { audio?: string; pinyin?: string; lessonTitle?: string; manualReview?: boolean } = {},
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
      manualReview: extra.manualReview,
    }
  }

  const claimFor = (word: ExamLessonWord, index: number) => {
    const truthful = index % 3 !== 2
    if (truthful) return word.gloss
    let best = ''
    let bestUses = Number.POSITIVE_INFINITY
    for (const candidate of items) {
      const gloss = candidate.word.gloss
      if (!gloss || gloss === word.gloss || candidate.word.hanzi === word.hanzi) continue
      const uses = falseClaimUses.get(gloss) ?? 0
      if (uses < bestUses) {
        best = gloss
        bestUses = uses
        if (uses === 0) break
      }
    }
    if (!best) return word.gloss
    falseClaimUses.set(best, bestUses + 1)
    return best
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
    const deferred: Item[] = []
    const questions: CourseExamQuestion[] = []
    let richBlocked = false
    let currentPart = 0
    let guard = 0
    const limit = Math.max(count, 1) * (queue.length + 5)
    while (questions.length < count && (pending.length || deferred.length) && guard < limit) {
      guard += 1
      const part = partNumber(questions.length, parts)
      if (part !== currentPart) {
        currentPart = part
        richBlocked = false
        pending.push(...deferred.splice(0))
      }
      const item = pending.shift() ?? deferred.shift()
      if (!item || usedHanzi.has(item.word.hanzi)) continue
      const question = build(part, item, questions.length, !richBlocked)
      if (!question && !richBlocked) {
        deferred.push(item)
        if (!pending.length) {
          richBlocked = true
          pending.push(...deferred.splice(0))
        }
        continue
      }
      if (!question) continue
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

  const system = input.system ?? '2.0'
  const level = input.level ?? 1
  const writing = input.writing ?? 0
  const translation = input.translation ?? 0
  const speaking = input.speaking ?? 0
  const writingParts = input.writingParts ?? []
  const translationParts = input.translationParts ?? []
  const speakingParts = input.speakingParts ?? []
  const vocabulary = items.map(item => item.word.hanzi)

  const takeFresh = (): Item | null => {
    const unused = items.filter(item => !usedHanzi.has(item.word.hanzi))
    return unused.find(item => !usedLessons.has(item.lessonTitle)) ?? unused[0] ?? null
  }

  const takeLine = (item: Item): Spoken | null => {
    const fromWord = exampleSentence(item.word, levelCharacters)
    if (fromWord && !usedSentences.has(fromWord)) {
      return {
        hanzi: fromWord,
        pinyin: item.word.pinyin,
        meaning: item.word.exampleGloss?.trim() || item.word.gloss,
        lessonTitle: item.lessonTitle,
      }
    }
    return peekSentence(item.lessonTitle)
  }

  const pushOpen = (
    section: CourseExamSection,
    part: number,
    item: Item,
    prompt: string,
    answer: string,
    explanation: string,
    manualReview = true,
  ): boolean => {
    const signature = `${prompt}\n${answer}`
    if (!prompt.trim() || usedPrompts.has(signature)) return false
    usedPrompts.add(signature)
    usedHanzi.add(item.word.hanzi)
    usedLessons.add(item.lessonTitle)
    questions.push({
      section,
      part,
      prompt,
      options: [],
      answer,
      pinyin: item.word.pinyin,
      explanation,
      manualReview,
    })
    return true
  }

  const buildSkill = (section: CourseExamSection, part: number, index: number, kind: Skill): boolean => {
    const item = takeFresh()
    if (!item) return false
    const { word } = item
    const seed = input.seed + 9000 + index * 13
    const line = takeLine(item)
    const cue = `${word.hanzi} (${word.pinyin})`
    if (kind === 'choose') {
      const built = make(section, part, item, copy.chooseHanzi(word.pinyin, word.gloss), uniqueOptions(word.hanzi, hanzis, seed), word.hanzi)
      if (!built) return false
      usedPrompts.add(`${built.prompt}\n${built.audio ?? ''}\n${built.answer}`)
      usedHanzi.add(word.hanzi)
      usedLessons.add(item.lessonTitle)
      questions.push(built)
      return true
    }
    if (kind === 'write') {
      return pushOpen(section, part, item, copy.writeHanzi(word.pinyin, word.gloss), word.hanzi, `${item.lessonTitle} · ${word.hanzi} · ${word.pinyin} · ${word.gloss}`, false)
    }
    if ((kind === 'reorder' || kind === 'summary' || kind === 'translate-to' || kind === 'translate-from' || kind === 'speak' || kind === 'essay' || kind === 'sentence') && line) {
      usedSentences.add(line.hanzi)
    }
    if (kind === 'reorder' && line) {
      const pieces = splitSentence(line.hanzi, vocabulary)
      const shuffled = shuffle(pieces, seed)
      if (shuffled.join('') === pieces.join('')) shuffled.reverse()
      return pushOpen(section, part, item, copy.reorder(shuffled.join(' / ')), line.hanzi, `${line.lessonTitle} · ${line.hanzi} · ${line.pinyin} · ${copy.reorderCheck}`)
    }
    if (kind === 'sentence') {
      return pushOpen(section, part, item, copy.sentence(cue), '', `${item.lessonTitle} · ${word.hanzi} · ${word.pinyin} · ${copy.sentenceCheck}`)
    }
    if (kind === 'summary' && line) {
      return pushOpen(section, part, item, copy.summary(line.hanzi), '', `${line.lessonTitle} · ${word.hanzi} · ${line.pinyin} · ${copy.summaryCheck}`)
    }
    if (kind === 'essay') {
      const support = line?.hanzi ?? word.hanzi
      return pushOpen(section, part, item, copy.essay(item.lessonTitle, support), '', `${item.lessonTitle} · ${word.hanzi} · ${word.pinyin} · ${copy.essayCheck}`)
    }
    if (kind === 'translate-to' && line) {
      return pushOpen(section, part, item, copy.translateTo(line.meaning), line.hanzi, `${line.lessonTitle} · ${word.hanzi} · ${line.pinyin} · ${copy.translateCheck(line.hanzi)}`)
    }
    if (kind === 'translate-from' && line) {
      return pushOpen(section, part, item, copy.translateFrom(line.hanzi), line.meaning, `${line.lessonTitle} · ${word.hanzi} · ${line.pinyin} · ${copy.translateCheck(line.meaning)}`)
    }
    if (kind === 'speak' && line) {
      return pushOpen(section, part, item, copy.speak(line.meaning), line.hanzi, `${line.lessonTitle} · ${word.hanzi} · ${line.pinyin} · ${copy.speakCheck(line.hanzi, line.pinyin)}`)
    }
    return pushOpen(section, part, item, copy.writeHanzi(word.pinyin, word.gloss), word.hanzi, `${item.lessonTitle} · ${word.hanzi} · ${word.pinyin} · ${word.gloss}`, false)
  }

  const skillBlock = (section: 'writing' | 'translation' | 'speaking', count: number, parts: number[]) => {
    for (let index = 0; index < count; index += 1) {
      const kind = skillFor(system, level, section, index)
      const part = partNumber(index, parts)
      if (!buildSkill(section, part, questions.length + index, kind)) return false
    }
    return true
  }

  if (writing > 0 && !skillBlock('writing', writing, writingParts)) return null
  if (translation > 0 && !skillBlock('translation', translation, translationParts)) return null
  if (speaking > 0 && !skillBlock('speaking', speaking, speakingParts)) return null

  return {
    questions,
    usedHanzi: [...usedHanzi],
    lessonCount: firstOfLesson.size,
    coveredLessons: usedLessons.size,
  }
}
