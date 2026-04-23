import { useState, useEffect, useRef } from 'react'

/**
 * mode: 'time' | 'words'
 * duration: number (seconds for time mode, ignored for words mode)
 * isRunning: boolean
 * isPaused: boolean
 * onEnd: () => void — called when countdown hits 0 (time mode only)
 */
export function useTimer({ mode, duration, isRunning, isPaused, onEnd }) {
  // time mode: counts down; words mode: counts up
  const [elapsed, setElapsed] = useState(0)
  const [remaining, setRemaining] = useState(duration)
  const intervalRef = useRef(null)

  // Reset when duration or mode changes (new test)
  useEffect(() => {
    setElapsed(0)
    setRemaining(duration)
  }, [duration, mode])

  useEffect(() => {
    if (!isRunning || isPaused) {
      clearInterval(intervalRef.current)
      return
    }
    intervalRef.current = setInterval(() => {
      if (mode === 'time') {
        setRemaining(prev => {
          const next = prev - 1
          if (next <= 0) {
            clearInterval(intervalRef.current)
            onEnd()
            return 0
          }
          return next
        })
        setElapsed(prev => prev + 1)
      } else {
        setElapsed(prev => prev + 1)
      }
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [isRunning, isPaused, mode, onEnd])

  return { elapsed, remaining }
}
