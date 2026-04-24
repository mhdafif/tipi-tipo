export interface Stats {
  wpm: number
  rawWpm: number
  accuracy: number
}

export function calcStats(
  correctChars: number,
  totalTypedChars: number,
  elapsedSeconds: number,
): Stats {
  if (elapsedSeconds === 0) return { wpm: 0, rawWpm: 0, accuracy: 100 }
  const minutes = elapsedSeconds / 60
  const wpm = Math.round((correctChars / 5) / minutes)
  const rawWpm = Math.round((totalTypedChars / 5) / minutes)
  const accuracy =
    totalTypedChars === 0
      ? 100
      : Math.round((correctChars / totalTypedChars) * 100)
  return { wpm, rawWpm, accuracy }
}
