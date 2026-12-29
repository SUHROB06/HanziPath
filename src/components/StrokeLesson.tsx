import { useState } from 'react'
import type { Locale } from '../i18n'
import { hanCharacters } from './hanzi'
import StrokePad from './StrokePad'

const text = {
  ru: {
    watch: 'Показать черты',
    write: 'Написать самому',
    strokes: 'черт',
    missing: 'Для этого знака нет проверенного порядка черт.',
    hint: 'Сначала посмотри порядок, потом обведи сам. Контур остаётся на клетке.',
  },
  en: {
    watch: 'Show strokes',
    write: 'Write it',
    strokes: 'strokes',
    missing: 'No verified stroke order is available for this character.',
    hint: 'Watch the stroke order, then trace it. The outline stays on the grid.',
  },
  uz: {
    watch: 'Chiziqlarni ko‘rsatish',
    write: 'O‘zing yozish',
    strokes: 'chiziq',
    missing: 'Bu belgi uchun tekshirilgan yozuv tartibi yo‘q.',
    hint: 'Avval tartibni ko‘ring, keyin o‘zing chizing. Kontur katakda qoladi.',
  },
} as const

export default function StrokeLesson({ hanzi, lang }: { hanzi: string; lang: Locale }) {
  const characters = hanCharacters(hanzi)
  const [index, setIndex] = useState(0)
  const [quiz, setQuiz] = useState(false)
  const [run, setRun] = useState(0)
  const [strokes, setStrokes] = useState<number | null>(null)
  const [missing, setMissing] = useState(false)
  const copy = text[lang]
  const character = characters[Math.min(index, Math.max(characters.length - 1, 0))]
  if (!character) return null

  return <div className="stroke-lesson">
    <p>{copy.hint}</p>
    <div className="stroke-chars" role="tablist">
      {characters.map((item, itemIndex) => <button
        key={`${item}-${itemIndex}`}
        type="button"
        className={itemIndex === index ? 'selected' : ''}
        onClick={() => { setIndex(itemIndex); setQuiz(false); setMissing(false); setStrokes(null); setRun(value => value + 1) }}
      >{item}</button>)}
    </div>
    <StrokePad
      key={`${character}-${quiz}-${run}`}
      character={character}
      quiz={quiz}
      outline
      onStrokeCount={setStrokes}
      onUnavailable={() => setMissing(true)}
      onComplete={() => setQuiz(false)}
    />
    {missing
      ? <p className="stroke-missing">{copy.missing}</p>
      : <p className="stroke-count">{strokes ? `${strokes} ${copy.strokes}` : ' '}</p>}
    <div className="study-actions">
      <button className="outline" type="button" onClick={() => { setQuiz(false); setMissing(false); setRun(value => value + 1) }}>{copy.watch}</button>
      <button className="primary" type="button" onClick={() => { setQuiz(true); setMissing(false); setRun(value => value + 1) }}>{copy.write}</button>
    </div>
    <small className="stroke-credit">Make Me a Hanzi · Arphic Public License</small>
  </div>
}
