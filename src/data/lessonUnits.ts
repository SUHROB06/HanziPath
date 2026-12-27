export const LESSON_WORD_MIN = 15
export const LESSON_WORD_PREFERRED_MAX = 25
export const LESSON_WORD_ABSOLUTE_MAX = 30

/**
 * Split a course vocabulary pool into balanced lesson blocks.
 *
 * Blocks normally contain 15–25 new words. For a pool of 26–30 words,
 * one block is retained because splitting it would create two blocks below
 * the 15-word minimum. Pools smaller than 15 remain one underfilled block;
 * words are never dropped or duplicated to satisfy a target.
 */
export function splitLessonWords<T>(words: T[]): T[][] {
  if (words.length === 0) return []

  const unitCount = words.length <= LESSON_WORD_ABSOLUTE_MAX
    ? 1
    : Math.ceil(words.length / LESSON_WORD_PREFERRED_MAX)
  const baseSize = Math.floor(words.length / unitCount)
  const remainder = words.length % unitCount

  return Array.from({ length: unitCount }, (_, index) => {
    const size = baseSize + (index < remainder ? 1 : 0)
    const start = index * baseSize + Math.min(index, remainder)
    return words.slice(start, start + size)
  })
}

/** Unverified fallback labels must never be treated as official HSK course membership. */
export function isCourseMembershipEligible(status?: string): boolean {
  return status !== 'unverified'
}
