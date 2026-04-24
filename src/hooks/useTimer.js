import { useState, useEffect, useRef } from 'react'

export function useTimer({ mode, duration, isRunning, isPaused, onEnd }) {
  const [elapsed, setElapsed] = useState(0)
  const [remaining, setRemaining] = useState(duration)
  const intervalRef = useRef(null)

  // Keep onEnd stable — store in ref so the interval never needs it as a dep
  const onEndRef = useRef(onEnd)
  useEffect(() => { onEndRef.current = onEnd }, [onEnd])

  // Reset when duration or mode changes (new test)
  useEffect(() => {
    setElapsed(0)
    setRemaining(duration)
  }, [duration, mode])

  useEffect(() => {
    clearInterval(intervalRef.current)
    if (!isRunning || isPaused) return

    intervalRef.current = setInterval(() => {
      if (mode === 'time') {
        setRemaining(prev => {
          const next = prev - 1
          if (next <= 0) {
            clearInterval(intervalRef.current)
            onEndRef.current()
            return 0
          }
          return next
        })
      }
      setElapsed(prev => prev + 1)
    }, 1000)

    return () => clearInterval(intervalRef.current)
  }, [isRunning, isPaused, mode]) // onEnd intentionally excluded — via ref

  return { elapsed, remaining }
}
