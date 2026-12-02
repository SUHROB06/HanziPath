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

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string' && item.length > 0)
    : []
}

function validDate(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}

function normalizeDailyTasks(value: unknown, today: string): { date: string; done: boolean[] } {
  if (!isRecord(value) || value.date !== today || !Array.isArray(value.done)) {
    return { date: today, done: [false, false, false] }
  }
  const done = value.done
  return { date: today, done: [0, 1, 2].map(index => done[index] === true) }
}

function normalizeDailyReviewCount(value: unknown, today: string): number {
  if (!isRecord(value) || value.date !== today) return 0
  const count = value.count
  return typeof count === 'number' && Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0
}

function normalizeGoal(value: unknown, fallback = 15): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(5, Math.min(100, Math.floor(value)))
    : fallback
}

function isValidReviewState(value: unknown): value is ReviewState {
  if (!isRecord(value)) return false
  const finite = (item: unknown) => typeof item === 'number' && Number.isFinite(item)
  return finite(value.repetitions)
    && finite(value.intervalDays)
    && finite(value.easeFactor)
    && finite(value.lapses)
    && finite(value.correctStreak)
    && finite(value.lastQuality)
    && validDate(value.dueAt)
    && validDate(value.lastReviewedAt)
    && validDate(value.updatedAt)
    && Array.isArray(value.recentQualities)
    && value.recentQualities.every(finite)
}

function normalizeReviewSchedule(value: unknown): Record<string, ReviewState> {
  if (!isRecord(value)) return {}
  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, ReviewState] => isValidReviewState(entry[1])),
  )
}

function mergeReviewSchedule(
  local: Record<string, ReviewState>,
  remote: Record<string, ReviewState>,
): Record<string, ReviewState> {
  const result: Record<string, ReviewState> = {}
  for (const id of new Set([...Object.keys(local), ...Object.keys(remote)])) {
    const localState = local[id]
    const remoteState = remote[id]
    if (!localState) result[id] = remoteState
    else if (!remoteState) result[id] = localState
    else result[id] = Date.parse(remoteState.updatedAt) > Date.parse(localState.updatedAt)
      ? remoteState
      : localState
  }
  return result
}

function validExamAttempt(value: unknown): value is ExamAttemptSummary {
  if (!isRecord(value)) return false
  return (value.system === '2.0' || value.system === '3.0')
    && typeof value.level === 'number' && Number.isFinite(value.level) && value.level >= 1 && value.level <= 9
    && typeof value.score === 'number' && Number.isFinite(value.score) && value.score >= 0
    && typeof value.total === 'number' && Number.isFinite(value.total) && value.total > 0
    && value.score <= value.total
    && validDate(value.date)
}

function normalizeExamHistory(value: unknown): ExamAttemptSummary[] {
  return Array.isArray(value) ? value.filter(validExamAttempt) : []
}

export function mergeLearningProgress(
  local: LearningProgressSnapshot,
  remote: Partial<LearningProgressSnapshot> | null | undefined,
  today: string,
): LearningProgressSnapshot {
  const localTasks = normalizeDailyTasks(local?.dailyTasks, today)
  const remoteTasks = normalizeDailyTasks(remote?.dailyTasks, today)
  const dailyTasks = {
    date: today,
    done: [0, 1, 2].map(index => localTasks.done[index] || remoteTasks.done[index]),
  }

  const attempts = [
    ...normalizeExamHistory(local?.examHistory),
    ...normalizeExamHistory(remote?.examHistory),
  ]
  const uniqueAttempts = [...new Map(attempts.map(item => [
    [item.system, item.level, item.score, item.total, item.date].join('|'),
    item,
  ])).values()]
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .slice(0, 50)

  const localGoal = normalizeGoal(local?.dailyGoalWords)
  const remoteGoal = normalizeGoal(remote?.dailyGoalWords, localGoal)

  return {
    version: 1,
    knownWords: [...new Set([...stringArray(local?.knownWords), ...stringArray(remote?.knownWords)])],
    favoriteWordIds: [...new Set([...stringArray(local?.favoriteWordIds), ...stringArray(remote?.favoriteWordIds)])],
    activityDays: [...new Set([...stringArray(local?.activityDays), ...stringArray(remote?.activityDays)])].sort().slice(-730),
    completedLessonIds: [...new Set([...stringArray(local?.completedLessonIds), ...stringArray(remote?.completedLessonIds)])],
    examHistory: uniqueAttempts,
    reviewSchedule: mergeReviewSchedule(
      normalizeReviewSchedule(local?.reviewSchedule),
      normalizeReviewSchedule(remote?.reviewSchedule),
    ),
    dailyTasks,
    dailyGoalWords: remoteGoal,
    dailyReviewCount: {
      date: today,
      count: Math.max(
        normalizeDailyReviewCount(local?.dailyReviewCount, today),
        normalizeDailyReviewCount(remote?.dailyReviewCount, today),
      ),
    },
  }
}
