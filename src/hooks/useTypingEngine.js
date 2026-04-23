import { useState, useCallback } from 'react'
import { calcStats } from '../utils/calcStats'

/**
 * words: string[] — the word list for this test
 * mode: 'time' | 'words'
 * isPaused: boolean
 * getElapsed: () => number — returns current elapsed seconds (via ref to avoid stale closure)
 * duration: number — test duration setting
 * onTestEnd: (result) => void
 */
export function useTypingEngine({ words, mode, isPaused, getElapsed, duration, onTestEnd }) {
  // wordStates: 'pending' | 'active' | 'locked-correct' | 'locked-error'
  const [wordStates, setWordStates] = useState(() => words.map((_, i) => i === 0 ? 'active' : 'pending'))
  const [currentInput, setCurrentInput] = useState('')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [phase, setPhase] = useState('idle') // 'idle' | 'running' | 'finished'
  const [wpmHistory, setWpmHistory] = useState([])
  // Char counters (incremented on word lock)
  const [correctChars, setCorrectChars] = useState(0)
  const [totalTypedChars, setTotalTypedChars] = useState(0)

  const reset = useCallback((newWords) => {
    setWordStates(newWords.map((_, i) => i === 0 ? 'active' : 'pending'))
    setCurrentInput('')
    setCurrentIndex(0)
    setPhase('idle')
    setWpmHistory([])
    setCorrectChars(0)
    setTotalTypedChars(0)
  }, [])

  const endTest = useCallback(() => {
    setPhase('finished')
    const currentElapsed = getElapsed()
    const { wpm, rawWpm, accuracy } = calcStats(correctChars, totalTypedChars, currentElapsed || 1)
    onTestEnd({
      wpm,
      rawWpm,
      accuracy,
      errors: wordStates.filter(s => s === 'locked-error').length,
      duration: currentElapsed,
      wpmHistory,
      mode,
    })
  }, [getElapsed, correctChars, totalTypedChars, wpmHistory, wordStates, onTestEnd, mode])

  // Called every second by timer via useEffect in consumer
  const recordWpmSnapshot = useCallback(() => {
    if (phase !== 'running') return
    const currentElapsed = getElapsed()
    const { wpm } = calcStats(correctChars, totalTypedChars, currentElapsed || 1)
    setWpmHistory(prev => [...prev, { second: currentElapsed, wpm }])
  }, [phase, correctChars, totalTypedChars, getElapsed])

  const handleKeyDown = useCallback((e) => {
    const key = e.key
    if (isPaused || phase === 'finished') return

    // Start test on first key
    if (phase === 'idle' && key !== 'Tab' && key !== 'Escape') {
      setPhase('running')
    }

    if (key === 'Tab') {
      e.preventDefault()
      // Reset handled by parent via onTabReset prop
      return
    }
    if (key === 'Escape') {
      reset(words)
      return
    }

    if (phase === 'idle') return // don't process further after phase transition

    if (key === ' ') {
      e.preventDefault()
      const expected = words[currentIndex]
      const isCorrect = currentInput === expected
      const newStates = [...wordStates]
      newStates[currentIndex] = isCorrect ? 'locked-correct' : 'locked-error'

      // Count chars
      const typed = currentInput.length
      const correct = isCorrect ? typed : 0
      setTotalTypedChars(prev => prev + typed)
      setCorrectChars(prev => prev + correct)

      const isLast = currentIndex === words.length - 1
      if (isLast && mode === 'words') {
        setWordStates(newStates)
        setCurrentInput('')
        endTest()
        return
      }

      newStates[currentIndex + 1] = 'active'
      setWordStates(newStates)
      setCurrentInput('')
      setCurrentIndex(prev => prev + 1)
      return
    }

    if (key === 'Backspace') {
      if (currentInput.length === 0) return // blocked at word boundary
      setCurrentInput(prev => prev.slice(0, -1))
      return
    }

    // Regular char — only single printable chars
    if (key.length === 1) {
      setCurrentInput(prev => prev + key)
    }
  }, [isPaused, phase, words, currentIndex, currentInput, wordStates, mode, endTest, reset])

  return {
    wordStates,
    currentInput,
    currentIndex,
    phase,
    wpmHistory,
    correctChars,
    totalTypedChars,
    handleKeyDown,
    recordWpmSnapshot,
    endTest,   // exposed so App.jsx can call it from useTimer's onEnd
    reset,
  }
}
