import { useRef, useEffect, useState } from 'react'
import { WordDisplay } from './WordDisplay'
import { PauseOverlay } from './PauseOverlay'
import { LiveStats } from './TestHUD'
import type { WordState, Phase } from '../hooks/useTypingEngine'
import type { CaretStyle } from '../hooks/useStorage'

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

function IconRestart() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="1 4 1 10 7 10"/>
      <path d="M3.51 15a9 9 0 1 0 .49-4.95"/>
    </svg>
  )
}

interface IconBtnProps {
  onClick: () => void
  icon: React.ReactNode
  label: string
}

function IconBtn({ onClick, icon, label }: IconBtnProps) {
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

interface ShortcutHintsProps {
  phase: Phase
  isPaused: boolean
  onReshuffle: () => void
  onRestart: () => void
  visible: boolean
}

function ShortcutHints({ phase, isPaused, onReshuffle, onRestart, visible }: ShortcutHintsProps) {
  const base = 'transition-opacity duration-300 absolute -translate-x-1/2 left-1/2'
  const opacity = visible ? 'opacity-100' : 'opacity-0'

  if (phase === 'idle') {
    return (
      <div className={`flex justify-center mt-5 ${base} ${opacity}`}>
        <IconBtn onClick={onReshuffle} icon={<IconShuffle />} label="reshuffle words (esc)" />
      </div>
    )
  }

  if (isPaused) {
    return (
      <div className={`flex justify-center items-center gap-2 mt-5 ${base} ${opacity}`}>
        <IconBtn onClick={onRestart} icon={<IconRestart />} label="restart test (tab)" />
        <IconBtn onClick={onReshuffle} icon={<IconShuffle />} label="reshuffle words (esc)" />
      </div>
    )
  }

  if (phase === 'running') {
    return null
  }

  return null
}

interface TypingArenaProps {
  words: string[]
  wordStates: WordState[]
  currentInput: string
  currentIndex: number
  lockedInputs: Record<number, string>
  isPaused: boolean
  setIsPaused: (v: boolean) => void
  handleKeyDown: (e: React.KeyboardEvent) => void
  onTabReset: () => void
  onNew: () => void
  phase: Phase
  wpm: number
  accuracy: number
  timeDisplay: string
  mode: string
  caretStyle?: CaretStyle
  quoteAuthor?: string
}

export function TypingArena({
  words, wordStates, currentInput, currentIndex, lockedInputs,
  isPaused, setIsPaused,
  handleKeyDown,
  onTabReset,
  onNew,
  phase,
  wpm, accuracy, timeDisplay, mode,
  caretStyle = 'line',
  quoteAuthor,
}: TypingArenaProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    inputRef.current?.focus()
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

  const handleKeyDownWrapper = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      // Tab only restarts when paused — prevents accidental restart during idle/active typing
      if (isPaused) {
        onTabReset()
      }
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
      <div
        className="relative cursor-text pt-9"
        onClick={handleArenaClick}
      >
        <LiveStats
          wpm={wpm}
          accuracy={accuracy}
          timeDisplay={timeDisplay}
          mode={mode}
          isPaused={isPaused}
          visible={phase === 'running'}
        />
        <input
          ref={inputRef}
          className="absolute opacity-0 w-0 h-0 pointer-events-none"
          onKeyDown={handleKeyDownWrapper}
          onChange={() => {}}
          onBlur={() => { if (!isPaused && !document.querySelector('[data-modal]')) inputRef.current?.focus() }}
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
            caretStyle={caretStyle}
          />
          {quoteAuthor && (
            <div className="mt-3 font-mono text-xs text-zinc-600 italic text-right">
              {quoteAuthor}
            </div>
          )}
        </div>
        {isPaused && <PauseOverlay onResume={handleResume} />}
      </div>
      <ShortcutHints
        phase={phase}
        isPaused={isPaused}
        onRestart={onTabReset}
        onReshuffle={onNew}
        visible={mounted}
      />
    </div>
  )
}
