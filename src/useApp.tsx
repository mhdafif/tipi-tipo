import { useState, useCallback, useEffect, useRef } from 'react'
import { useTypingEngine, type TestResult } from './hooks/useTypingEngine'
import { useTimer } from './hooks/useTimer'
import { useStorage } from './hooks/useStorage'
import { generateWords, type Language } from './utils/generateWords'
import { calcStats } from './utils/calcStats'

const TIME_WORD_BUFFER = 200

type Mode = 'time' | 'words'
type View = 'typing' | 'results'

function getInitialWords(mode: Mode, duration: number, lang: Language): string[] {
  return mode === 'time' ? generateWords(TIME_WORD_BUFFER, lang) : generateWords(duration, lang)
}

const useApp = () => {
  /*======================== UseState ======================== */

  const [view, setView] = useState<View>('typing')
  const [mode, setMode] = useState<Mode>('time')
  const [duration, setDuration] = useState(30)
  const [isPaused, setIsPaused] = useState(false)
  const [testResult, setTestResult] = useState<TestResult | null>(null)
  const [lang, setLang] = useState<Language>('en')
  const [words, setWords] = useState<string[]>(() => getInitialWords('time', 30, 'en'))
  const [resetKey, setResetKey] = useState(0)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  /*======================== Others ======================== */

  const elapsedRef = useRef(0)
  const getElapsed = useCallback(() => elapsedRef.current, [])

  /*======================== Queries ======================== */

  const { history, best, saveResult } = useStorage()

  const engine = useTypingEngine({
    words,
    mode,
    isPaused,
    getElapsed,
    duration,
    onTestEnd: useCallback((result: TestResult) => {
      setTestResult(result)
      setView('results')
    }, []),
  })

  const { elapsed, remaining } = useTimer({
    mode,
    duration,
    isRunning: engine.phase === 'running',
    isPaused,
    onEnd: engine.endTest,
    resetKey,
  })

  const { wpm, accuracy } = calcStats(engine.correctChars, engine.totalTypedChars, elapsed || 1)
  const timeDisplay = mode === 'time' ? `${remaining}s` : `${elapsed}s`

  /*======================== UseEffect ======================== */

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

  // Close stats drawer when test starts
  useEffect(() => {
    if (engine.phase === 'running') setIsDrawerOpen(false)
  }, [engine.phase])

  // Pause on window blur
  useEffect(() => {
    const handleBlur = () => {
      if (engine.phase === 'running') setIsPaused(true)
    }
    window.addEventListener('blur', handleBlur)
    return () => window.removeEventListener('blur', handleBlur)
  }, [engine.phase])

  // Pause on mouse movement while running
  useEffect(() => {
    const handleMouseMove = () => {
      if (engine.phase === 'running' && !isPaused) setIsPaused(true)
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [engine.phase, isPaused])

  // Save to storage when result arrives
  useEffect(() => {
    if (testResult) saveResult(testResult, lang)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testResult])

  /*======================== Handler ======================== */

  const handleReset = useCallback(
    (newWords?: string[]) => {
      setIsPaused(false)
      setResetKey(k => k + 1)
      engine.reset(newWords ?? words)
    },
    [engine, words],
  )

  const handleRetry = useCallback(() => {
    setView('typing')
    handleReset(words)
  }, [words, handleReset])

  const handleNew = useCallback(() => {
    const newWords = getInitialWords(mode, duration, lang)
    setWords(newWords)
    setView('typing')
    handleReset(newWords)
  }, [mode, duration, lang, handleReset])

  const handleModeChange = useCallback((newMode: string) => {
    const m = newMode as Mode
    setMode(m)
    const newDur = m === 'time' ? 30 : 25
    setDuration(newDur)
    const newWords = getInitialWords(m, newDur, lang)
    setWords(newWords)
    setView('typing')
    setIsPaused(false)
    engine.reset(newWords)
  }, [engine, lang])

  const handleDurationChange = useCallback((newDur: number) => {
    setDuration(newDur)
    const newWords = getInitialWords(mode, newDur, lang)
    setWords(newWords)
    setView('typing')
    setIsPaused(false)
    engine.reset(newWords)
  }, [mode, lang, engine])

  const handleLangChange = useCallback((newLang: Language) => {
    setLang(newLang)
    const newWords = getInitialWords(mode, duration, newLang)
    setWords(newWords)
    setView('typing')
    setIsPaused(false)
    engine.reset(newWords)
  }, [mode, duration, engine])

  /*======================== Return ======================== */

  return {
    view,
    mode,
    duration,
    lang,
    isPaused,
    setIsPaused,
    testResult,
    words,
    engine,
    wpm,
    accuracy,
    timeDisplay,
    history,
    best,
    handleRetry,
    handleNew,
    handleModeChange,
    handleDurationChange,
    handleLangChange,
    isDrawerOpen,
    setIsDrawerOpen,
  }
}

export default useApp
