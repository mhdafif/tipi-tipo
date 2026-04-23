import { useEffect } from 'react'

/**
 * phase: 'idle' | 'running' | 'finished'
 * setIsPaused: (boolean) => void
 *
 * Triggers pause only on window blur (tab switch / window unfocus).
 * Mouse movement intentionally NOT used — it fires during typing on laptops.
 */
export function useMousePause({ phase, setIsPaused }) {
  useEffect(() => {
    const handleBlur = () => {
      if (phase === 'running') setIsPaused(true)
    }
    window.addEventListener('blur', handleBlur)
    return () => {
      window.removeEventListener('blur', handleBlur)
    }
  }, [phase, setIsPaused])
}
