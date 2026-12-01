import type { ReviewState } from './spacedRepetition'

export type ExamAttemptSummary = {
  system: '2.0' | '3.0'
  level: number
  score: number
  total: number
  date: string
  manualAnswered?: number
  manualTotal?: number
  durationSeconds?: number
  sectionStats?: Array<{
    section: 'listening' | 'reading' | 'writing' | 'translation' | 'speaking'
    total: number
    scored: number
    correct: number
    manual: number
    manualAnswered: number
  }>
  answers?: Array<{
    section: 'listening' | 'reading' | 'writing' | 'translation' | 'speaking'
    part?: number
    prompt: string
    response: string
    expectedAnswer?: string
    manualReview: boolean
    correct?: boolean
    explanation?: string
  }>
}

export type LearningProgressSnapshot = {
  version: 1
  knownWords: string[]
  favoriteWordIds: string[]
  activityDays: string[]
  completedLessonIds: string[]
  examHistory: ExamAttemptSummary[]
  reviewSchedule: Record<string, ReviewState>
  dailyTasks: { date: string; done: boolean[] }
  dailyGoalWords: number
  dailyReviewCount: { date: string; count: number }
}

export const emptyLearningProgress = (today: string): LearningProgressSnapshot => ({
  version: 1,
  knownWords: [],
  favoriteWordIds: [],
  activityDays: [],
  completedLessonIds: [],
  examHistory: [],
  reviewSchedule: {},
  dailyTasks: { date: today, done: [false, false, false] },
  dailyGoalWords: 15,
  dailyReviewCount: { date: today, count: 0 },
})

function union<T>(...lists: T[][]): T[] {
  return [...new Set(lists.flat())]
}

function validDate(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}

function mergeReviewSchedule(
  local: Record<string, ReviewState>,
  remote: Record<string, ReviewState>,
): Record<string, ReviewState> {
  const result: Record<string, ReviewState> = {}
  for (const id of new Set([...Object.keys(local), ...Object.keys(remote)])) {
    const a = local[id]
    const b = remote[id]
    if (!a) result[id] = b
    else if (!b) result[id] = a
    else result[id] = Date.parse(b.updatedAt) > Date.parse(a.updatedAt) ? b : a
  }
  return result
}

export function mergeLearningProgress(
  local: LearningProgressSnapshot,
  remote: Partial<LearningProgressSnapshot> | null | undefined,
  today: string,
): LearningProgressSnapshot {
  if (!remote) return {
    ...local,
    dailyTasks: local.dailyTasks.date === today
      ? local.dailyTasks
      : { date: today, done: [false, false, false] },
  }

  const remoteTasks = remote.dailyTasks && typeof remote.dailyTasks === 'object'
    ? remote.dailyTasks
    : null
  const localTasks = local.dailyTasks
  const dailyTasks = remoteTasks?.date === today && localTasks.date === today
    ? { date: today, done: [0, 1, 2].map(index => Boolean(remoteTasks.done?.[index] || localTasks.done[index])) }
    : remoteTasks?.date === today
      ? { date: today, done: [0, 1, 2].map(index => Boolean(remoteTasks.done?.[index])) }
      : localTasks.date === today
        ? localTasks
        : { date: today, done: [false, false, false] }

  const remoteAttempts = Array.isArray(remote.examHistory) ? remote.examHistory : []
  const localAttempts = Array.isArray(local.examHistory) ? local.examHistory : []
  const attempts = [...localAttempts, ...remoteAttempts]
    .filter(item => item && validDate(item.date))
  const uniqueAttemptMap = new Map<string, typeof attempts[number]>()
  for (const item of attempts) {
    const key = [item.system, item.level, item.score, item.total, item.date].join('|')
    const existing = uniqueAttemptMap.get(key)
    // Prefer the richer record when an older local summary and a newer cloud
    // snapshot describe the same attempt.
    if (!existing || (item.answers?.length ?? 0) > (existing.answers?.length ?? 0)) {
      uniqueAttemptMap.set(key, item)
    }
  }
  const uniqueAttempts = [...uniqueAttemptMap.values()]
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .slice(0, 50)

  return {
    version: 1,
    knownWords: union(
      Array.isArray(local.knownWords) ? local.knownWords : [],
      Array.isArray(remote.knownWords) ? remote.knownWords : [],
    ),
    favoriteWordIds: union(
      Array.isArray(local.favoriteWordIds) ? local.favoriteWordIds : [],
      Array.isArray(remote.favoriteWordIds) ? remote.favoriteWordIds : [],
    ),
    activityDays: union(
      Array.isArray(local.activityDays) ? local.activityDays : [],
      Array.isArray(remote.activityDays) ? remote.activityDays : [],
    ).sort().slice(-730),
    completedLessonIds: union(
      Array.isArray(local.completedLessonIds) ? local.completedLessonIds : [],
      Array.isArray(remote.completedLessonIds) ? remote.completedLessonIds : [],
    ),
    examHistory: uniqueAttempts,
    reviewSchedule: mergeReviewSchedule(
      local.reviewSchedule && typeof local.reviewSchedule === 'object' ? local.reviewSchedule : {},
      remote.reviewSchedule && typeof remote.reviewSchedule === 'object' ? remote.reviewSchedule : {},
    ),
    dailyTasks,
    dailyGoalWords: Number.isFinite(remote.dailyGoalWords)
      ? Math.max(5, Math.min(100, Number(remote.dailyGoalWords)))
      : local.dailyGoalWords,
    dailyReviewCount: {
      date: today,
      count: Math.max(
        remote.dailyReviewCount?.date === today ? Math.max(0, Number(remote.dailyReviewCount.count) || 0) : 0,
        local.dailyReviewCount?.date === today ? Math.max(0, Number(local.dailyReviewCount.count) || 0) : 0,
      ),
    },
  }
}
