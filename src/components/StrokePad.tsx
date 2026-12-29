import { useEffect, useRef } from 'react'
import HanziWriter from 'hanzi-writer'

type StrokePadProps = {
  character: string
  quiz: boolean
  outline: boolean
  size?: number
  onComplete?: (mistakes: number) => void
  onUnavailable?: () => void
  onStrokeCount?: (count: number) => void
}

export default function StrokePad({
  character,
  quiz,
  outline,
  size = 220,
  onComplete,
  onUnavailable,
  onStrokeCount,
}: StrokePadProps) {
  const host = useRef<HTMLDivElement>(null)
  const onCompleteRef = useRef(onComplete)
  const onUnavailableRef = useRef(onUnavailable)
  const onStrokeCountRef = useRef(onStrokeCount)
  onCompleteRef.current = onComplete
  onUnavailableRef.current = onUnavailable
  onStrokeCountRef.current = onStrokeCount

  useEffect(() => {
    const node = host.current
    if (!node) return
    let alive = true
    node.replaceChildren()
    const theme = getComputedStyle(node.closest('.app') ?? document.documentElement)
    const ink = theme.getPropertyValue('--ink').trim() || '#241c16'
    const line = theme.getPropertyValue('--line').trim() || '#e0cc9e'
    const cinnabar = theme.getPropertyValue('--jade').trim() || '#b42318'
    const gold = theme.getPropertyValue('--gold').trim() || '#c6a15b'
    const writer = HanziWriter.create(node, character, {
      width: size,
      height: size,
      padding: 16,
      showOutline: outline,
      showCharacter: !quiz,
      strokeAnimationSpeed: 0.8,
      delayBetweenStrokes: 240,
      strokeColor: ink,
      radicalColor: cinnabar,
      outlineColor: line,
      drawingColor: cinnabar,
      highlightColor: gold,
      highlightCompleteColor: gold,
      drawingWidth: 22,
      onLoadCharDataSuccess(data) {
        if (alive) onStrokeCountRef.current?.(data.strokes.length)
      },
      onLoadCharDataError() {
        if (alive) onUnavailableRef.current?.()
      },
    })
    if (quiz) {
      void writer.quiz({
        leniency: 1.05,
        showHintAfterMisses: 2,
        markStrokeCorrectAfterMisses: 6,
        highlightOnComplete: true,
        onComplete(summary) {
          if (alive) onCompleteRef.current?.(summary.totalMistakes)
        },
      })
    } else {
      void writer.animateCharacter()
    }
    return () => {
      alive = false
      node.replaceChildren()
    }
  }, [character, quiz, outline, size])

  return <div className="stroke-pad" ref={host} style={{ width: size, height: size }} />
}
