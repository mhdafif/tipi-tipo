// src/components/TypingArena.jsx
import { useRef, useEffect, useState } from 'react'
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

// Shuffle icon (SVG)
function IconShuffle() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 3 21 3 21 8"/>
      <line x1="4" y1="20" x2="21" y2="3"/>
      <polyline points="21 16 21 21 16 21"/>
      <line x1="15" y1="15" x2="21" y2="21"/>
    </svg>
  )
}

// Restart / rotate-ccw icon (SVG)
function IconRestart() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="1 4 1 10 7 10"/>
      <path d="M3.51 15a9 9 0 1 0 .49-4.95"/>
    </svg>
  )
}

function IconBtn({ onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      title={label}
      className="flex items-center justify-center w-8 h-8 rounded text-zinc-600 hover:text-zinc-400 hover:bg-zinc-800 transition-colors cursor-pointer"
    >
      {icon}
    </button>
  )
}

function ShortcutHints({ phase, isPaused, onReshuffle, onRestart, visible }) {
  const base = 'transition-opacity duration-300'
  const opacity = visible ? 'opacity-100' : 'opacity-0'

  if (phase === 'idle') {
    return (
      <div className={`flex items-center gap-2 mt-5 ${base} ${opacity}`}>
        <IconBtn onClick={onReshuffle} icon={<IconShuffle />} label="reshuffle words (tab)" />
      </div>
    )
  }

  if (isPaused) {
    return (
      <div className={`flex items-center gap-2 mt-5 ${base} ${opacity}`}>
        <IconBtn onClick={onRestart} icon={<IconRestart />} label="restart test (tab)" />
        <IconBtn onClick={onReshuffle} icon={<IconShuffle />} label="reshuffle words (esc)" />
      </div>
    )
  }

  if (phase === 'running') {
    return (
      <div className={`flex flex-col gap-1.5 mt-6 ${base} ${opacity}`}>
        <div className="flex items-center gap-2 font-mono text-sm text-zinc-600">
          <Kbd>tab</Kbd>
          <span className="text-zinc-700">›</span>
          <Kbd>enter</Kbd>
          <span>-</span>
          <span>restart test</span>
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
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    inputRef.current?.focus()
    // Delay hint appearance to avoid flash on initial paint
    const t = setTimeout(() => setMounted(true), 150)
    return () => clearTimeout(t)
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
      <ShortcutHints phase={phase} isPaused={isPaused} onRestart={onTabReset} onReshuffle={onNew} visible={mounted} />
    </div>
  )
}
