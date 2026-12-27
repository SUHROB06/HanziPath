import type { CourseLevel, CourseSystem, LessonTemplate } from './curriculum'
import type { LessonVocabularyEntry } from './lessonVocabulary'
import type { ExamListeningQuestion } from './examListeningBank'
import { normalizeDictionaryPinyin } from './dictionaryQuality'

export type StudyWord = {
  sourceEntryKey?: string
  hanzi: string
  pinyin: string
  ru: string
  en: string
  uz?: string | null
  ruStatus?: string
  uzStatus?: string
  courseStage?: CourseLevel
  courseSystems?: CourseSystem[]
  level20: number | string | null
  level30: number | string | null
  example: string
  examplePinyin: string
  exampleRu: string
  exampleEn: string
}

export type StudyCatalog = {
  lessonTemplates: LessonTemplate[]
  originalLessonWords: StudyWord[]
  examListeningBank: ExamListeningQuestion[]
}

function buildAuthoredWords(lessonVocabulary: LessonVocabularyEntry[]): StudyWord[] {
  const unique = new Map<string, StudyWord>()

  lessonVocabulary.forEach((entry, index) => {
    const key = `${entry.stage}|${entry.hanzi}|${normalizeDictionaryPinyin(entry.pinyin)}`
    const existing = unique.get(key)

    if (existing) {
      existing.courseSystems = [...new Set([
        ...(existing.courseSystems ?? []),
        ...entry.systems,
      ])]
      return
    }

    unique.set(key, {
      sourceEntryKey: `hanzipath-course-${entry.stage}-${index + 1}`,
      hanzi: entry.hanzi,
      pinyin: entry.pinyin,
      ru: entry.ru,
      en: entry.en,
      uz: entry.uz,
      ruStatus: 'ai_draft_unverified',
      uzStatus: 'ai_draft_unverified',
      courseStage: entry.stage,
      courseSystems: entry.systems,
      level20: null,
      level30: null,
      example: '',
      examplePinyin: '',
      exampleRu: '',
      exampleEn: '',
    })
  })

  return [...unique.values()]
}

/** Loads lesson templates, authored vocabulary and the exam listening bank on demand. */
export function loadStudyCatalog(): Promise<StudyCatalog> {
  return Promise.all([
    import('./curriculum'),
    import('./hsk30Curriculum'),
    import('./lessonVocabulary'),
    import('./examListeningBank'),
  ]).then(([curriculum, hsk30, vocabulary, listening]) => ({
    lessonTemplates: [...curriculum.lessonTemplates, ...hsk30.hsk30LessonTemplates],
    originalLessonWords: buildAuthoredWords(vocabulary.lessonVocabulary),
    examListeningBank: listening.examListeningBank,
  }))
}
