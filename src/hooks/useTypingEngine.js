import { useState, useCallback } from 'react'
import { calcStats } from '../utils/calcStats'

export function useTypingEngine({ words, mode, isPaused, getElapsed, duration, onTestEnd }) {
  const [wordStates, setWordStates] = useState(() => words.map((_, i) => i === 0 ? 'active' : 'pending'))
  const [currentInput, setCurrentInput] = useState('')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [phase, setPhase] = useState('idle')
  const [wpmHistory, setWpmHistory] = useState([])
  const [correctChars, setCorrectChars] = useState(0)
  const [totalTypedChars, setTotalTypedChars] = useState(0)
  // Store what the user actually typed for each locked word (for display)
  const [lockedInputs, setLockedInputs] = useState({})

  const reset = useCallback((newWords) => {
    setWordStates(newWords.map((_, i) => i === 0 ? 'active' : 'pending'))
    setCurrentInput('')
    setCurrentIndex(0)
    setPhase('idle')
    setWpmHistory([])
    setCorrectChars(0)
    setTotalTypedChars(0)
    setLockedInputs({})
  }, [])

  const endTest = useCallback(() => {
    setPhase('finished')
    const currentElapsed = getElapsed()
    const { wpm, rawWpm, accuracy } = calcStats(correctChars, totalTypedChars, currentElapsed || 1)
    onTestEnd({
      wpm, rawWpm, accuracy,
      errors: wordStates.filter(s => s === 'locked-error').length,
      duration: currentElapsed,
      wpmHistory,
      mode,
    })
  }, [getElapsed, correctChars, totalTypedChars, wpmHistory, wordStates, onTestEnd, mode])

  const recordWpmSnapshot = useCallback(() => {
    if (phase !== 'running') return
    const currentElapsed = getElapsed()
    const { wpm } = calcStats(correctChars, totalTypedChars, currentElapsed || 1)
    setWpmHistory(prev => [...prev, { second: currentElapsed, wpm }])
  }, [phase, correctChars, totalTypedChars, getElapsed])

  const handleKeyDown = useCallback((e) => {
    const key = e.key
    if (isPaused || phase === 'finished') return

    if (key === 'Tab') {
      e.preventDefault()
      return
    }
    if (key === 'Escape') {
      reset(words)
      return
    }

    // Start test only on a printable non-space character
    if (phase === 'idle') {
      if (key.length === 1 && key !== ' ') {
        setPhase('running')
        setCurrentInput(key)
      }
      return
    }

    if (key === ' ') {
      e.preventDefault()
      // Don't lock if nothing typed
      if (currentInput.length === 0) return

      const expected = words[currentIndex]
      const isCorrect = currentInput === expected
      const newStates = [...wordStates]
      newStates[currentIndex] = isCorrect ? 'locked-correct' : 'locked-error'

      const typed = currentInput.length
      const correct = isCorrect ? expected.length : 0
      setTotalTypedChars(prev => prev + typed)
      setCorrectChars(prev => prev + correct)
      setLockedInputs(prev => ({ ...prev, [currentIndex]: currentInput }))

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
      if (currentInput.length === 0) return
      setCurrentInput(prev => prev.slice(0, -1))
      return
    }

    if (key.length === 1) {
      setCurrentInput(prev => prev + key)
    }
  }, [isPaused, phase, words, currentIndex, currentInput, wordStates, mode, endTest, reset])

  return {
    wordStates,
    currentInput,
    currentIndex,
    lockedInputs,
    phase,
    wpmHistory,
    correctChars,
    totalTypedChars,
    handleKeyDown,
    recordWpmSnapshot,
    endTest,
    reset,
  }
}
