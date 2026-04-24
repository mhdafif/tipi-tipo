// src/components/TypingArena.jsx
import { useRef, useEffect } from 'react'
import { WordDisplay } from './WordDisplay'
import { PauseOverlay } from './PauseOverlay'
import { LiveStats } from './TestHUD'

export function TypingArena({
  words, wordStates, currentInput, currentIndex,
  isPaused, setIsPaused,
  handleKeyDown,
  onTabReset,
  wpm, accuracy, timeDisplay, mode,
}) {
  const inputRef = useRef(null)

  // Auto-focus on mount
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
    if (isPaused) {
      setIsPaused(false)
      return
    }
    handleKeyDown(e)
  }

  return (
    <div className="w-full max-w-3xl mx-auto px-4">
      <LiveStats wpm={wpm} accuracy={accuracy} timeDisplay={timeDisplay} mode={mode} isPaused={isPaused} />
      <div
        className="relative cursor-text"
        onClick={handleArenaClick}
      >
        {/* Hidden input captures all keyboard events */}
        <input
          ref={inputRef}
          className="absolute opacity-0 w-0 h-0 pointer-events-none"
          onKeyDown={handleKeyDownWrapper}
          onChange={() => {}}
          onBlur={() => { if (!isPaused) inputRef.current?.focus() }}
          value={currentInput}
          aria-label="typing input"
        />
        {/* Word display area */}
        <div style={{ filter: isPaused ? 'blur(5px)' : 'none' }}>
          <WordDisplay
            words={words}
            wordStates={wordStates}
            currentInput={currentInput}
            currentIndex={currentIndex}
          />
        </div>
        {/* Pause overlay */}
        {isPaused && <PauseOverlay onResume={handleResume} />}
      </div>
    </div>
  )
}
