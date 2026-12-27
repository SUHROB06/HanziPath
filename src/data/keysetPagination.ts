export interface PaginationRepositoryError {
  code: string
  message: string
}

export interface PaginationResult<T> {
  data: T
  error: PaginationRepositoryError | null
}

const INCOMPLETE_PAGE_ERROR: PaginationRepositoryError = {
  code: 'INCOMPLETE_PAGINATED_RESULT',
  message: 'The vocabulary query returned an incomplete or changing page; results may not be safely represented.',
}

/**
 * Fetches all rows using keyset pagination.
 *
 * PostgREST exact counts are calculated after filters, including the keyset
 * cursor. Therefore each page reports the number of rows remaining after its
 * cursor, not the original unfiltered total.
 */
export async function fetchAllPages<T extends { id: string }>(
  queryPage: (cursor: string | null, limit: number) => PromiseLike<{
    data: unknown
    error: unknown
    count: number | null
  }>,
  pageSize = 500,
): Promise<PaginationResult<T[]>> {
  const empty = (): PaginationResult<T[]> => ({ data: [], error: null })
  const failed = (error: PaginationRepositoryError): PaginationResult<T[]> => ({
    data: [],
    error,
  })

  if (!Number.isInteger(pageSize) || pageSize < 1) {
    return failed({
      code: 'INVALID_PAGE_SIZE',
      message: 'The pagination page size must be a positive integer.',
    })
  }

  const rows: T[] = []
  const seenIds = new Set<string>()
  let cursor: string | null = null
  let expectedTotal: number | null = null

  try {
    while (true) {
      const { data, error, count } = await queryPage(cursor, pageSize)

      if (error) {
        const candidate = error as { code?: unknown; message?: unknown }
        return failed({
          code: typeof candidate?.code === 'string' ? candidate.code : 'VOCABULARY_QUERY_FAILED',
          message: typeof candidate?.message === 'string' ? candidate.message : 'The vocabulary request failed.',
        })
      }

      if (typeof count !== 'number' || !Number.isSafeInteger(count) || count < 0) {
        return failed({
          code: 'MISSING_EXACT_COUNT',
          message: 'The database did not return a valid exact row count.',
        })
      }

      const expectedRemaining: number = expectedTotal === null
        ? count
        : expectedTotal - rows.length

      if (count !== expectedRemaining) {
        return failed(INCOMPLETE_PAGE_ERROR)
      }

      if (expectedTotal === null) expectedTotal = count

      const page = (data ?? []) as T[]
      const expectedPageSize = Math.min(pageSize, expectedRemaining)

      if (page.length !== expectedPageSize) {
        return failed(INCOMPLETE_PAGE_ERROR)
      }

      if (page.length === 0) break

      let previousId = cursor
      for (const row of page) {
        if (
          !row ||
          typeof row.id !== 'string' ||
          row.id.length === 0 ||
          seenIds.has(row.id) ||
          (previousId !== null && row.id <= previousId)
        ) {
          return failed(INCOMPLETE_PAGE_ERROR)
        }

        seenIds.add(row.id)
        previousId = row.id
      }

      rows.push(...page)
      cursor = page[page.length - 1].id

      if (rows.length === expectedTotal) break
    }

    return { data: rows, error: null }
  } catch (error) {
    const candidate = error as { code?: unknown; message?: unknown }
    return failed({
      code: typeof candidate?.code === 'string' ? candidate.code : 'VOCABULARY_QUERY_FAILED',
      message: typeof candidate?.message === 'string' ? candidate.message : 'The vocabulary request failed.',
    })
  }
}
