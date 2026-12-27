import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { transform } from 'esbuild'

const source = await readFile(new URL('../src/data/keysetPagination.ts', import.meta.url), 'utf8')
const { code } = await transform(source, { loader: 'ts', format: 'esm', target: 'node18' })
const pagination = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`)
const { fetchAllPages } = pagination

const makeRows = (start, count) => Array.from({ length: count }, (_, index) => ({
  id: String(start + index).padStart(5, '0'),
  value: start + index,
}))

// Full catalog across multiple pages, including a short final page.
{
  const all = makeRows(0, 1100)
  const calls = []
  const result = await fetchAllPages(async (cursor, limit) => {
    const offset = cursor === null ? 0 : Number(cursor) + 1
    calls.push({ cursor, limit })
    const data = all.slice(offset, offset + limit)
    return { data, error: null, count: all.length - offset }
  }, 500)

  assert.equal(result.error, null)
  assert.equal(result.data.length, 1100)
  assert.deepEqual(result.data.map(row => row.id), all.map(row => row.id))
  assert.equal(new Set(result.data.map(row => row.id)).size, 1100)
  assert.deepEqual(calls.map(call => call.cursor), [null, '00499', '00999'])
}

// Exact page boundary: do not request an unnecessary empty fourth page.
{
  const all = makeRows(0, 1000)
  let calls = 0
  const result = await fetchAllPages(async (cursor, limit) => {
    const offset = cursor === null ? 0 : Number(cursor) + 1
    calls += 1
    return { data: all.slice(offset, offset + limit), error: null, count: all.length - offset }
  }, 500)
  assert.equal(result.error, null)
  assert.equal(result.data.length, 1000)
  assert.equal(calls, 2)
}

// Empty result is a successful empty catalog.
{
  const result = await fetchAllPages(async () => ({ data: [], error: null, count: 0 }), 500)
  assert.deepEqual(result, { data: [], error: null })
}

// Count is remaining rows after the cursor, not the original total.
{
  let calls = 0
  const all = makeRows(0, 700)
  const result = await fetchAllPages(async (cursor, limit) => {
    const offset = cursor === null ? 0 : Number(cursor) + 1
    calls += 1
    return { data: all.slice(offset, offset + limit), error: null, count: all.length - offset }
  }, 500)
  assert.equal(result.error, null)
  assert.equal(result.data.length, 700)
  assert.equal(calls, 2)
}

// Detect a changing remaining set between pages.
{
  let calls = 0
  const result = await fetchAllPages(async (cursor, limit) => {
    calls += 1
    if (cursor === null) return { data: makeRows(0, limit), error: null, count: 1000 }
    return { data: makeRows(500, limit), error: null, count: 501 }
  }, 500)
  assert.equal(result.data.length, 0)
  assert.equal(result.error?.code, 'INCOMPLETE_PAGINATED_RESULT')
}

// A short page while more rows are expected is rejected.
{
  const result = await fetchAllPages(async () => ({
    data: makeRows(0, 499),
    error: null,
    count: 1000,
  }), 500)
  assert.equal(result.error?.code, 'INCOMPLETE_PAGINATED_RESULT')
}

// Duplicate IDs inside or across pages are rejected.
{
  const result = await fetchAllPages(async (cursor) => cursor === null
    ? { data: [{ id: 'a' }, { id: 'b' }], error: null, count: 4 }
    : { data: [{ id: 'b' }, { id: 'c' }], error: null, count: 2 }, 2)
  assert.equal(result.error?.code, 'INCOMPLETE_PAGINATED_RESULT')
}
{
  const result = await fetchAllPages(async () => ({
    data: [{ id: 'a' }, { id: 'a' }],
    error: null,
    count: 2,
  }), 2)
  assert.equal(result.error?.code, 'INCOMPLETE_PAGINATED_RESULT')
}

// Non-advancing or out-of-order cursors are rejected.
{
  const result = await fetchAllPages(async () => ({
    data: [{ id: 'b' }, { id: 'a' }],
    error: null,
    count: 2,
  }), 2)
  assert.equal(result.error?.code, 'INCOMPLETE_PAGINATED_RESULT')
}

// Missing exact count and backend/network errors remain explicit failures.
{
  const missing = await fetchAllPages(async () => ({ data: [], error: null, count: null }), 500)
  assert.equal(missing.error?.code, 'MISSING_EXACT_COUNT')

  const backend = await fetchAllPages(async () => ({
    data: null,
    error: { code: '42501', message: 'permission denied' },
    count: null,
  }), 500)
  assert.equal(backend.error?.code, '42501')
  assert.match(backend.error?.message ?? '', /permission denied/)

  const network = await fetchAllPages(async () => {
    throw new Error('network disconnected')
  }, 500)
  assert.equal(network.error?.code, 'VOCABULARY_QUERY_FAILED')
  assert.match(network.error?.message ?? '', /network disconnected/)
}

// Invalid page sizes fail without issuing a request.
{
  let called = false
  const result = await fetchAllPages(async () => {
    called = true
    return { data: [], error: null, count: 0 }
  }, 0)
  assert.equal(called, false)
  assert.equal(result.error?.code, 'INVALID_PAGE_SIZE')
}

console.log('Vocabulary keyset pagination tests passed: multi-page, final page, exact boundary, empty result, count drift, short page, duplicate IDs, cursor order, missing count, backend/network errors, invalid page size.')
