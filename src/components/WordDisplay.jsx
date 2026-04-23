// src/components/WordDisplay.jsx
import { useRef, useEffect, useState } from 'react'
import { Caret } from './Caret'

const STATE_CLASS = {
  'pending':        'text-zinc-700',
  'active':         'text-zinc-200',
  'locked-correct': 'text-orange-500 text-glow',
  'locked-error':   'text-red-500 underline decoration-red-800 underline-offset-4',
}

function WordChar({ expected, typed, isActive, charIndex, inputLength }) {
  if (!isActive) return <span>{expected}</span>
  if (charIndex < inputLength) {
    const isCorrect = typed === expected
    return <span className={isCorrect ? 'text-orange-400' : 'text-red-400'}>{expected}</span>
  }
  return <span className="text-zinc-600">{expected}</span>
}

function ActiveWord({ word, currentInput }) {
  const chars = word.split('')
  const caretPos = currentInput.length // caret goes BEFORE chars[caretPos]
  const nodes = []

  for (let ci = 0; ci < chars.length; ci++) {
    // Insert caret before the char at caretPos
    if (ci === caretPos) {
      nodes.push(<Caret key="caret" />)
    }
    nodes.push(
      <WordChar
        key={ci}
        expected={chars[ci]}
        typed={currentInput[ci]}
        isActive={true}
        charIndex={ci}
        inputLength={caretPos}
      />
    )
  }
  // Caret at the end (all chars typed)
  if (caretPos >= chars.length) {
    nodes.push(<Caret key="caret" />)
  }

  return <>{nodes}</>
}

export function WordDisplay({ words, wordStates, currentInput, currentIndex }) {
  const containerRef = useRef(null)
  const wordRefs = useRef([])
  const lineHeightRef = useRef(null)
  const [rowOffset, setRowOffset] = useState(0)
  const [clipHeight, setClipHeight] = useState(132) // 3 * 44px fallback

  // Recompute row offset whenever active word changes
  useEffect(() => {
    if (!containerRef.current) return
    const activeEl = wordRefs.current[currentIndex]
    if (!activeEl) return

    const containerRect = containerRef.current.getBoundingClientRect()

    // Measure line height from pair of words on different rows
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
    // Keep active row in position 1 (middle of 3)
    setRowOffset(Math.max(0, activeRow - 1) * lh)
  }, [currentIndex, words])

  // Reset when word list changes (new test)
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
                : word.split('').map((char, ci) => (
                    <WordChar
                      key={ci}
                      expected={char}
                      typed={undefined}
                      isActive={false}
                      charIndex={ci}
                      inputLength={0}
                    />
                  ))
              }
            </span>
          )
        })}
      </div>
    </div>
  )
}
