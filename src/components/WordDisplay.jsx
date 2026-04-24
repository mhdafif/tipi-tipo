// src/components/WordDisplay.jsx
import { useRef, useEffect, useState, memo } from 'react'
import { Caret } from './Caret'

// Active word: caret between chars, overflow shown in red
function ActiveWord({ word, currentInput }) {
  const chars = word.split('')
  const caretPos = currentInput.length
  const nodes = []

  for (let ci = 0; ci < chars.length; ci++) {
    if (ci === caretPos) nodes.push(<Caret key="caret" />)
    if (ci < caretPos) {
      const isCorrect = currentInput[ci] === chars[ci]
      nodes.push(
        <span key={ci} className={isCorrect ? 'text-orange-400' : 'text-red-400'}>
          {chars[ci]}
        </span>
      )
    } else {
      nodes.push(<span key={ci} className="text-zinc-600">{chars[ci]}</span>)
    }
  }

  // Overflow chars beyond word length
  for (let ci = chars.length; ci < caretPos; ci++) {
    nodes.push(<span key={`ov-${ci}`} className="text-red-400">{currentInput[ci]}</span>)
  }

  if (caretPos >= chars.length) nodes.push(<Caret key="caret" />)

  return <>{nodes}</>
}

// Locked-error word: shows what was typed vs expected
// - chars typed correctly → orange
// - chars typed wrong → red
// - chars not reached (typed < expected) → dim pending color, underlined
// - overflow chars typed beyond word → red
function LockedErrorWord({ word, typed }) {
  const chars = word.split('')
  const nodes = []

  for (let ci = 0; ci < chars.length; ci++) {
    if (ci < typed.length) {
      const isCorrect = typed[ci] === chars[ci]
      nodes.push(
        <span key={ci} className={`underline decoration-red-800 underline-offset-4 ${isCorrect ? 'text-orange-500' : 'text-red-400'}`}>
          {chars[ci]}
        </span>
      )
    } else {
      // Not reached — dim + underline to show the error extends here
      nodes.push(
        <span key={ci} className="text-zinc-700 underline decoration-red-800 underline-offset-4">
          {chars[ci]}
        </span>
      )
    }
  }

  // Overflow typed chars beyond word length
  for (let ci = chars.length; ci < typed.length; ci++) {
    nodes.push(
      <span key={`ov-${ci}`} className="text-red-400 underline decoration-red-800 underline-offset-4">
        {typed[ci]}
      </span>
    )
  }

  return <>{nodes}</>
}

// Memoized static word (pending or locked-correct) — never re-renders unless state changes
const StaticWord = memo(function StaticWord({ word }) {
  return <>{word.split('').map((char, ci) => <span key={ci}>{char}</span>)}</>
})

export function WordDisplay({ words, wordStates, currentInput, currentIndex, lockedInputs }) {
  const containerRef = useRef(null)
  const wordRefs = useRef([])
  const lineHeightRef = useRef(null)
  const [rowOffset, setRowOffset] = useState(0)
  const [clipHeight, setClipHeight] = useState(132)

  useEffect(() => {
    if (!containerRef.current) return
    const activeEl = wordRefs.current[currentIndex]
    if (!activeEl) return

    const containerRect = containerRef.current.getBoundingClientRect()

    if (!lineHeightRef.current) {
      for (let i = 1; i < wordRefs.current.length; i++) {
        const a = wordRefs.current[0]?.getBoundingClientRect()
        const b = wordRefs.current[i]?.getBoundingClientRect()
        if (a && b && Math.abs(b.top - a.top) > 4) {
          lineHeightRef.current = b.top - a.top
          break
        }
      }
      if (!lineHeightRef.current) lineHeightRef.current = 44
    }

    const lh = lineHeightRef.current
    setClipHeight(3 * lh)
    const activeTop = activeEl.getBoundingClientRect().top - containerRect.top
    const activeRow = Math.round(activeTop / lh)
    setRowOffset(Math.max(0, activeRow - 1) * lh)
  }, [currentIndex, words])

  useEffect(() => {
    lineHeightRef.current = null
    setRowOffset(0)
  }, [words])

  return (
    <div style={{ height: clipHeight, overflow: 'hidden' }}>
      <div
        ref={containerRef}
        className="font-mono text-xl leading-relaxed select-none pointer-events-none flex flex-wrap gap-x-3 gap-y-2"
        style={{ transform: `translateY(-${rowOffset}px)`, transition: 'transform 0.15s ease' }}
      >
        {words.map((word, wi) => {
          const state = wordStates[wi]
          const isActive = state === 'active'
          const isLockedError = state === 'locked-error'

          let content
          if (isActive) {
            content = <ActiveWord word={word} currentInput={currentInput} />
          } else if (isLockedError) {
            content = <LockedErrorWord word={word} typed={lockedInputs[wi] ?? ''} />
          } else {
            content = <StaticWord word={word} />
          }

          const baseClass = isActive
            ? 'text-zinc-200'
            : isLockedError
              ? '' // colors handled per-char inside LockedErrorWord
              : state === 'locked-correct'
                ? 'text-orange-500 text-glow'
                : 'text-zinc-700' // pending

          return (
            <span
              key={wi}
              ref={el => { wordRefs.current[wi] = el }}
              className={`relative ${baseClass}`}
            >
              {content}
            </span>
          )
        })}
      </div>
    </div>
  )
}
