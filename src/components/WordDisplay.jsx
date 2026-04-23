// src/components/WordDisplay.jsx
import { useRef, useEffect, useState, memo } from 'react'
import { Caret } from './Caret'

const STATE_CLASS = {
  'pending':        'text-zinc-700',
  'active':         'text-zinc-200',
  'locked-correct': 'text-orange-500 text-glow',
  'locked-error':   'text-red-500 underline decoration-red-800 underline-offset-4',
}

// Memoized locked/pending word — never re-renders unless state changes
const StaticWord = memo(function StaticWord({ word, state }) {
  return (
    <>
      {word.split('').map((char, ci) => (
        <span key={ci}>{char}</span>
      ))}
    </>
  )
})

function ActiveWord({ word, currentInput }) {
  const chars = word.split('')
  const caretPos = currentInput.length
  const nodes = []

  // Render chars up to word length, with caret inserted at caretPos
  for (let ci = 0; ci < chars.length; ci++) {
    if (ci === caretPos) nodes.push(<Caret key="caret" />)
    const typed = currentInput[ci]
    if (ci < caretPos) {
      const isCorrect = typed === chars[ci]
      nodes.push(
        <span key={ci} className={isCorrect ? 'text-orange-400' : 'text-red-400'}>
          {chars[ci]}
        </span>
      )
    } else {
      nodes.push(<span key={ci} className="text-zinc-600">{chars[ci]}</span>)
    }
  }

  // Overflow chars typed beyond the word length — shown in red
  if (caretPos > chars.length) {
    for (let ci = chars.length; ci < caretPos; ci++) {
      nodes.push(
        <span key={`ov-${ci}`} className="text-red-400">{currentInput[ci]}</span>
      )
    }
  }

  // Caret at end
  if (caretPos >= chars.length) nodes.push(<Caret key="caret" />)

  return <>{nodes}</>
}

export function WordDisplay({ words, wordStates, currentInput, currentIndex }) {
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
          return (
            <span
              key={wi}
              ref={el => { wordRefs.current[wi] = el }}
              className={`relative ${STATE_CLASS[state]}`}
            >
              {isActive
                ? <ActiveWord word={word} currentInput={currentInput} />
                : <StaticWord word={word} state={state} />
              }
            </span>
          )
        })}
      </div>
    </div>
  )
}
