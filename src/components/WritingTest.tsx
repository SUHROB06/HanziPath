import { useRef, useState } from 'react'
import type { Locale } from '../i18n'
import { hanCharacters } from './hanzi'
import StrokePad from './StrokePad'

export type WritingPrompt = {
  id: string
  hanzi: string
  pinyin: string
  gloss: string
}

export type WritingAttempt = {
  date: string
  score: number
  total: number
  system: string
  level: number
}

const copy = {
  ru: {
    intro: 'Напиши иероглиф по пиньиню и переводу. Контур скрыт: после двух ошибок подсветится следующая черта. Слова с ошибками остаются на повторение.',
    start: 'Тест: 8 слов',
    review: 'Повторить ошибки',
    empty: 'Для этого уровня пока нет слов, которые можно написать.',
    noneDue: 'Ошибок для повторения нет.',
    word: 'Слово',
    of: 'из',
    sign: 'Знак',
    write: 'Напиши этот знак',
    result: 'Без ошибок',
    missed: 'Нужно повторить',
    again: 'Ещё один тест',
    back: 'К выбору',
    history: 'История написания',
    clean: 'Чисто',
    mistakes: 'ошибок',
    unavailable: 'Для этого знака нет порядка черт, слово пропущено.',
  },
  en: {
    intro: 'Write the character from the pinyin and meaning. The outline is hidden; after two mistakes the next stroke is highlighted. Missed words stay in review.',
    start: 'Test: 8 words',
    review: 'Review mistakes',
    empty: 'This level has no words available for writing yet.',
    noneDue: 'Nothing to review.',
    word: 'Word',
    of: 'of',
    sign: 'Character',
    write: 'Write this character',
    result: 'Clean',
    missed: 'Review these',
    again: 'Another test',
    back: 'Back',
    history: 'Writing history',
    clean: 'Clean',
    mistakes: 'mistakes',
    unavailable: 'No stroke data for this character, so the word was skipped.',
  },
  uz: {
    intro: 'Pinyin va tarjimaga qarab iyeroglif yozing. Kontur yashirin; ikki xatodan keyin keyingi chiziq yonadi. Xato so‘zlar takrorlashda qoladi.',
    start: 'Test: 8 so‘z',
    review: 'Xatolarni takrorlash',
    empty: 'Bu daraja uchun yoziladigan so‘z hozircha yo‘q.',
    noneDue: 'Takrorlash uchun xato yo‘q.',
    word: 'So‘z',
    of: '/',
    sign: 'Belgi',
    write: 'Shu belgini yozing',
    result: 'Xatosiz',
    missed: 'Takrorlash kerak',
    again: 'Yana bir test',
    back: 'Ortga',
    history: 'Yozuv tarixi',
    clean: 'Toza',
    mistakes: 'xato',
    unavailable: 'Bu belgi uchun chiziq tartibi yo‘q, so‘z o‘tkazib yuborildi.',
  },
} as const

function shuffle<T>(items: T[]): T[] {
  const next = [...items]
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    const current = next[index]
    next[index] = next[swap]
    next[swap] = current
  }
  return next
}

export function pickWritingSession(pool: WritingPrompt[], count: number): WritingPrompt[] {
  const unique = [...new Map(pool.map(item => [item.hanzi, item])).values()]
    .filter(item => hanCharacters(item.hanzi).length > 0)
  const short = unique.filter(item => hanCharacters(item.hanzi).length <= 2)
  const source = short.length >= Math.min(count, 4) ? short : unique
  return shuffle(source).slice(0, count)
}

type WordResult = { prompt: WritingPrompt; mistakes: number; skipped: boolean }

export default function WritingTest({
  pool,
  review,
  history,
  lang,
  system,
  level,
  onSystem,
  onLevel,
  onFinish,
}: {
  pool: WritingPrompt[]
  review: WritingPrompt[]
  history: WritingAttempt[]
  lang: Locale
  system: '2.0' | '3.0'
  level: number
  onSystem: (system: '2.0' | '3.0') => void
  onLevel: (level: number) => void
  onFinish: (review: WritingPrompt[], attempt: WritingAttempt | null) => void
}) {
  const t = copy[lang]
  const [session, setSession] = useState<WritingPrompt[] | null>(null)
  const [index, setIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [wordMistakes, setWordMistakes] = useState(0)
  const [skipped, setSkipped] = useState(false)
  const [notice, setNotice] = useState('')
  const [results, setResults] = useState<WordResult[] | null>(null)
  const collected = useRef<WordResult[]>([])
  const step = useRef('')
  const levels = system === '2.0' ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6, 7]
  const current = session?.[index]
  const characters = current ? hanCharacters(current.hanzi) : []
  const character = characters[charIndex]

  const begin = (items: WritingPrompt[]) => {
    setSession(items)
    setIndex(0)
    setCharIndex(0)
    setWordMistakes(0)
    setSkipped(false)
    setNotice('')
    setResults(null)
    collected.current = []
    step.current = ''
  }

  const finishWord = (mistakes: number, wordSkipped: boolean, fromIndex: number) => {
    if (!session) return
    const prompt = session[fromIndex]
    const nextResults = [...collected.current, { prompt, mistakes, skipped: wordSkipped }]
    collected.current = nextResults
    if (fromIndex + 1 >= session.length) {
      const scored = nextResults.filter(item => !item.skipped)
      const score = scored.filter(item => item.mistakes === 0).length
      const kept = new Map(review.map(item => [item.id, item]))
      for (const item of nextResults) {
        if (item.skipped) continue
        if (item.mistakes === 0) kept.delete(item.prompt.id)
        else kept.set(item.prompt.id, item.prompt)
      }
      const attempt = scored.length > 0
        ? { date: new Date().toISOString(), score, total: scored.length, system, level }
        : null
      setResults(nextResults)
      setSession(null)
      onFinish([...kept.values()], attempt)
      return
    }
    setIndex(fromIndex + 1)
    setCharIndex(0)
    setWordMistakes(0)
    setSkipped(false)
    setNotice('')
  }

  const advance = (addedMistakes: number, unavailable = false) => {
    if (!current) return
    const token = `${index}:${charIndex}`
    if (step.current === token) return
    step.current = token
    const mistakes = wordMistakes + addedMistakes
    const wordSkipped = skipped || unavailable
    if (unavailable) setNotice(t.unavailable)
    if (charIndex + 1 < characters.length) {
      setWordMistakes(mistakes)
      setSkipped(wordSkipped)
      setCharIndex(value => value + 1)
      return
    }
    finishWord(mistakes, wordSkipped, index)
  }

  return <div className="writing-test">
    <p className="notice-text">{t.intro}</p>
    {!session && !results && <>
      <div className="standard-switch" role="group">
        {(['2.0', '3.0'] as const).map(item => <button key={item} type="button" className={`outline ${system === item ? 'selected' : ''}`} onClick={() => onSystem(item)}>HSK {item}</button>)}
      </div>
      <div className="course-levels exam-levels" role="group">
        {levels.map(item => <button key={item} type="button" className={`course-level ${level === item ? 'selected' : ''}`} onClick={() => onLevel(item)}><b>{system === '3.0' && item === 7 ? 'HSK 3.0 · 7–9' : `HSK ${system} · ${item}`}</b></button>)}
      </div>
      <div className="study-actions">
        <button className="primary" type="button" disabled={pool.length === 0} onClick={() => begin(pickWritingSession(pool, 8))}>{t.start}</button>
        <button className="outline" type="button" disabled={review.length === 0} onClick={() => begin(pickWritingSession(review, 8))}>{t.review} · {review.length}</button>
      </div>
      {pool.length === 0 && <p className="stroke-missing">{t.empty}</p>}
      {history.length > 0 && <section className="exam-history">
        <div className="section-heading"><h3>{t.history}</h3></div>
        {history.slice(0, 5).map(item => <div className="exam-history-row" key={item.date}>
          <span>HSK {item.system} · {item.level === 7 && item.system === '3.0' ? '7–9' : item.level}</span>
          <b>{item.score}/{item.total}</b>
          <small>{new Date(item.date).toLocaleDateString(lang)}</small>
        </div>)}
      </section>}
    </>}

    {session && current && character && <div className="writing-active">
      <div className="exam-active-head">
        <div>
          <span className="kicker">{t.word} {index + 1} {t.of} {session.length} · {t.sign} {charIndex + 1} {t.of} {characters.length}</span>
          <h3>{t.write}</h3>
        </div>
      </div>
      <div className="exam-progress"><i style={{ width: `${(index + characters.length === 0 ? 0 : (index + (charIndex / characters.length)) / session.length) * 100}%` }}/></div>
      <p className="writing-prompt"><b>{current.pinyin}</b><span>{current.gloss}</span></p>
      <StrokePad
        key={`${current.id}-${charIndex}`}
        character={character}
        quiz
        outline={false}
        onComplete={mistakes => advance(mistakes)}
        onUnavailable={() => advance(0, true)}
      />
      {notice && <p className="stroke-missing">{notice}</p>}
      <small className="stroke-credit">Make Me a Hanzi · Arphic Public License</small>
    </div>}

    {results && !session && <div className="exam-result">
      <span className="kicker">{t.result}</span>
      <strong>{results.filter(item => !item.skipped && item.mistakes === 0).length} / {results.filter(item => !item.skipped).length}</strong>
      {results.some(item => !item.skipped && item.mistakes > 0) && <section className="exam-answer-review">
        <h3>{t.missed}</h3>
        {results.filter(item => !item.skipped && item.mistakes > 0).map(item => <article className="exam-review-row incorrect" key={item.prompt.id}>
          <div className="exam-review-title"><b>{item.prompt.hanzi}</b><span>{item.mistakes} {t.mistakes}</span></div>
          <small>{item.prompt.pinyin} · {item.prompt.gloss}</small>
        </article>)}
      </section>}
      {results.every(item => item.skipped || item.mistakes === 0) && <p>{t.noneDue}</p>}
      <div className="study-actions">
        <button className="primary" type="button" onClick={() => begin(pickWritingSession(pool, 8))} disabled={pool.length === 0}>{t.again}</button>
        <button className="outline" type="button" onClick={() => setResults(null)}>{t.back}</button>
      </div>
    </div>}
  </div>
}
