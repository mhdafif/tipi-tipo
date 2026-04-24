// src/App.jsx
import { useState, useCallback, useEffect, useRef } from 'react'
import { Header } from './components/Header'
import { TypingArena } from './components/TypingArena'
import { ResultsScreen } from './components/ResultsScreen'
import { Footer } from './components/Footer'
import { useTypingEngine } from './hooks/useTypingEngine'
import { useTimer } from './hooks/useTimer'
import { generateWords } from './utils/generateWords'
import { calcStats } from './utils/calcStats'

const TIME_WORD_BUFFER = 200

function getInitialWords(mode, duration) {
  return mode === 'time'
    ? generateWords(TIME_WORD_BUFFER)
    : generateWords(duration)
}

export default function App() {
  const [view, setView] = useState('typing')
  const [mode, setMode] = useState('time')
  const [duration, setDuration] = useState(30)
  const [isPaused, setIsPaused] = useState(false)
  const [testResult, setTestResult] = useState(null)
  const [words, setWords] = useState(() => getInitialWords('time', 30))
  const [resetKey, setResetKey] = useState(0)

  const handleTestEnd = useCallback((result) => {
    setTestResult(result)
    setView('results')
  }, [])

  const elapsedRef = useRef(0)
  const getElapsed = useCallback(() => elapsedRef.current, [])

  const engine = useTypingEngine({
    words,
    mode,
    isPaused,
    getElapsed,
    duration,
    onTestEnd: handleTestEnd,
  })

  const { elapsed, remaining } = useTimer({
    mode,
    duration,
    isRunning: engine.phase === 'running',
    isPaused,
    onEnd: engine.endTest,
    resetKey,
  })

  // Sync elapsed to ref
  useEffect(() => {
    elapsedRef.current = elapsed
  }, [elapsed])

  // Record WPM snapshot each second
  useEffect(() => {
    if (engine.phase === 'running' && !isPaused) {
      engine.recordWpmSnapshot()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed])

  // Pause on window blur (tab away) — only when running
  useEffect(() => {
    const handleBlur = () => {
      if (engine.phase === 'running') setIsPaused(true)
    }
    window.addEventListener('blur', handleBlur)
    return () => window.removeEventListener('blur', handleBlur)
  }, [engine.phase])

  // Pause on mouse movement — only when running and not already paused
  useEffect(() => {
    const handleMouseMove = () => {
      if (engine.phase === 'running' && !isPaused) setIsPaused(true)
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [engine.phase, isPaused])

  const { wpm, accuracy } = calcStats(engine.correctChars, engine.totalTypedChars, elapsed || 1)
  const timeDisplay = mode === 'time' ? `${remaining}s` : `${elapsed}s`

  const handleReset = useCallback((newWords) => {
    setIsPaused(false)
    setResetKey(k => k + 1)
    engine.reset(newWords || words)
  }, [engine, words])

  const handleRetry = useCallback(() => {
    setView('typing')
    handleReset(words)
  }, [words, handleReset])

  const handleNew = useCallback(() => {
    const newWords = getInitialWords(mode, duration)
    setWords(newWords)
    setView('typing')
    handleReset(newWords)
  }, [mode, duration, handleReset])

  const handleModeChange = (newMode) => {
    setMode(newMode)
    const newDur = newMode === 'time' ? 30 : 25
    setDuration(newDur)
    const newWords = getInitialWords(newMode, newDur)
    setWords(newWords)
    setView('typing')
    setIsPaused(false)
    engine.reset(newWords)
  }

  const handleDurationChange = (newDur) => {
    setDuration(newDur)
    const newWords = getInitialWords(mode, newDur)
    setWords(newWords)
    setView('typing')
    setIsPaused(false)
    engine.reset(newWords)
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-300 hud-grid flex flex-col">
      <Header
        mode={mode}
        duration={duration}
        onModeChange={handleModeChange}
        onDurationChange={handleDurationChange}
        disabled={engine.phase === 'running'}
        phase={engine.phase}
        isPaused={isPaused}
      />
      <main className="flex-1 flex flex-col justify-center py-8">
        {view === 'typing' ? (
          <TypingArena
            words={words}
            wordStates={engine.wordStates}
            currentInput={engine.currentInput}
            currentIndex={engine.currentIndex}
            lockedInputs={engine.lockedInputs}
            isPaused={isPaused}
            setIsPaused={setIsPaused}
            handleKeyDown={engine.handleKeyDown}
            onTabReset={handleRetry}
            onNew={handleNew}
            phase={engine.phase}
            wpm={wpm}
            accuracy={accuracy}
            timeDisplay={timeDisplay}
            mode={mode}
          />
        ) : (
          <ResultsScreen
            result={testResult}
            onRetry={handleRetry}
            onNew={handleNew}
          />
        )}
      </main>
      <Footer />
    </div>
  )
}
