// src/components/TypingArena.jsx
import { useRef, useEffect } from 'react'
import { WordDisplay } from './WordDisplay'
import { PauseOverlay } from './PauseOverlay'
import { LiveStats } from './TestHUD'

function Kbd({ children }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded font-mono text-xs text-zinc-400 bg-zinc-800 border border-zinc-700">
      {children}
    </span>
  )
}

function ShortcutHints({ phase, isPaused, onReshuffle, onRestart }) {
  if (phase === 'idle') {
    return (
      <div className="flex items-center gap-2 font-mono text-sm text-zinc-600 mt-6">
        <Kbd>tab</Kbd>
        <span>-</span>
        <span>reshuffle words</span>
      </div>
    )
  }

  if (isPaused) {
    return (
      <div className="flex items-center gap-2 font-mono text-sm text-zinc-600 mt-6">
        <Kbd>tab</Kbd>
        <span>-</span>
        <span>restart test</span>
      </div>
    )
  }

  if (phase === 'running') {
    return (
      <div className="flex flex-col gap-1.5 mt-6">
        <div className="flex items-center gap-2 font-mono text-sm text-zinc-600">
          <Kbd>tab</Kbd>
          <span className="text-zinc-700">›</span>
          <Kbd>enter</Kbd>
          <span>-</span>
          <span>restart test</span>
        </div>
        <div className="flex items-center gap-2 font-mono text-sm text-zinc-600">
          <Kbd>esc</Kbd>
          <span>-</span>
          <span>reshuffle words</span>
        </div>
      </div>
    )
  }

  return null
}

export function TypingArena({
  words, wordStates, currentInput, currentIndex, lockedInputs,
  isPaused, setIsPaused,
  handleKeyDown,
  onTabReset,
  onNew,
  phase,
  wpm, accuracy, timeDisplay, mode,
}) {
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleResume = () => {
    setIsPaused(false)
    inputRef.current?.focus()
  }

  const handleArenaClick = () => {
    if (isPaused) {
      handleResume()
    } else {
      inputRef.current?.focus()
    }
  }

  const handleKeyDownWrapper = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      onTabReset()
      return
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      onNew()
      return
    }
    if (isPaused) {
      setIsPaused(false)
      return
    }
    handleKeyDown(e)
  }

  return (
    <div className="w-full max-w-3xl mx-auto px-4">
      {/* Live stats only visible while test is running */}
      {phase === 'running' && (
        <LiveStats wpm={wpm} accuracy={accuracy} timeDisplay={timeDisplay} mode={mode} isPaused={isPaused} />
      )}
      <div
        className="relative cursor-text"
        onClick={handleArenaClick}
      >
        <input
          ref={inputRef}
          className="absolute opacity-0 w-0 h-0 pointer-events-none"
          onKeyDown={handleKeyDownWrapper}
          onChange={() => {}}
          onBlur={() => { if (!isPaused) inputRef.current?.focus() }}
          value={currentInput}
          aria-label="typing input"
        />
        <div style={{ filter: isPaused ? 'blur(5px)' : 'none' }}>
          <WordDisplay
            words={words}
            wordStates={wordStates}
            currentInput={currentInput}
            currentIndex={currentIndex}
            lockedInputs={lockedInputs}
          />
        </div>
        {isPaused && <PauseOverlay onResume={handleResume} />}
      </div>
      <ShortcutHints phase={phase} isPaused={isPaused} onRestart={onTabReset} onReshuffle={onNew} />
    </div>
  )
}
