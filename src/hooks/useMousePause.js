import { useEffect } from 'react'

/**
 * phase: 'idle' | 'running' | 'finished'
 * setIsPaused: (boolean) => void
 *
 * Triggers pause on mousemove or window blur, only during 'running' phase.
 */
export function useMousePause({ phase, setIsPaused }) {
  useEffect(() => {
    const handleMouseMove = () => {
      if (phase === 'running') setIsPaused(true)
    }
    const handleBlur = () => {
      if (phase === 'running') setIsPaused(true)
    }
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('blur', handleBlur)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('blur', handleBlur)
    }
  }, [phase, setIsPaused])
}
