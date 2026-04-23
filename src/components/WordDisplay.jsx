// src/components/WordDisplay.jsx
import { Caret } from './Caret'

const STATE_CLASS = {
  'pending':        'text-zinc-700',
  'active':         'text-zinc-200',
  'locked-correct': 'text-orange-500 text-glow',
  'locked-error':   'text-red-500 underline decoration-red-800 underline-offset-4',
}

function WordChar({ expected, typed, isActive, charIndex, inputLength }) {
  if (!isActive) {
    return <span>{expected}</span>
  }
  if (charIndex < inputLength) {
    const isCorrect = typed === expected
    return (
      <span className={isCorrect ? 'text-orange-400' : 'text-red-400'}>
        {expected}
      </span>
    )
  }
  return <span className="text-zinc-600">{expected}</span>
}

export function WordDisplay({ words, wordStates, currentInput, currentIndex }) {
  return (
    <div
      className="font-mono text-xl leading-relaxed select-none pointer-events-none flex flex-wrap gap-x-3 gap-y-2"
    >
      {words.map((word, wi) => {
        const state = wordStates[wi]
        const isActive = state === 'active'
        return (
          <span key={wi} className={`relative ${STATE_CLASS[state]}`}>
            {word.split('').map((char, ci) => (
              <WordChar
                key={ci}
                expected={char}
                typed={isActive ? currentInput[ci] : undefined}
                isActive={isActive}
                charIndex={ci}
                inputLength={isActive ? currentInput.length : 0}
              />
            ))}
            {/* Caret: renders after last typed char in active word */}
            {isActive && currentInput.length >= word.length && <Caret />}
          </span>
        )
      })}
    </div>
  )
}
