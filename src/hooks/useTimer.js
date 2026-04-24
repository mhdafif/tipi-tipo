import { useState, useEffect, useRef } from 'react'

export function useTimer({ mode, duration, isRunning, isPaused, onEnd, resetKey }) {
  const [elapsed, setElapsed] = useState(0)
  const [remaining, setRemaining] = useState(duration)
  const intervalRef = useRef(null)

  const onEndRef = useRef(onEnd)
  useEffect(() => { onEndRef.current = onEnd }, [onEnd])

  // Reset when duration, mode, or resetKey changes
  useEffect(() => {
    clearInterval(intervalRef.current)
    setElapsed(0)
    setRemaining(duration)
  }, [duration, mode, resetKey])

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
  }, [isRunning, isPaused, mode])

  return { elapsed, remaining }
}
