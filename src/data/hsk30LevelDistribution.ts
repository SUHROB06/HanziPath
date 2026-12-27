type Hsk30Word = {
  hanzi: string
  pinyin: string
  level30: number | string | null
  courseStage?: number | string | null
}

/**
 * HSK 3.0's official combined 7–9 band is encoded as numeric band 7 in the
 * source catalog. The app's curriculum has three in-house stages, so split
 * that one official pool deterministically across stages 7, 8 and 9.
 */
export function hsk30WordsForCourseLevel<T extends Hsk30Word>(entries: T[], level: number): T[] {
  const sourceBand = level >= 7 ? '7' : String(level)
  const pool = entries.filter(word =>
    !word.courseStage && String(word.level30 ?? '') === sourceBand,
  )

  if (level < 7) return pool

  const ordered = [...pool].sort((a, b) => {
    const left = `${a.hanzi}|${a.pinyin}`
    const right = `${b.hanzi}|${b.pinyin}`
    return left < right ? -1 : left > right ? 1 : 0
  })

  return ordered.filter((_, index) => index % 3 === level - 7)
}
