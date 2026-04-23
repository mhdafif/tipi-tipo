/**
 * @param {number} correctChars  — chars typed correctly across all locked-correct words
 * @param {number} totalTypedChars — all chars typed (including errors)
 * @param {number} elapsedSeconds — time mode: elapsed; words mode: count-up
 * @returns {{ wpm, rawWpm, accuracy }}
 */
export function calcStats(correctChars, totalTypedChars, elapsedSeconds) {
  if (elapsedSeconds === 0) return { wpm: 0, rawWpm: 0, accuracy: 100 }
  const minutes = elapsedSeconds / 60
  const wpm = Math.round((correctChars / 5) / minutes)
  const rawWpm = Math.round((totalTypedChars / 5) / minutes)
  const accuracy = totalTypedChars === 0
    ? 100
    : Math.round((correctChars / totalTypedChars) * 100)
  return { wpm, rawWpm, accuracy }
}
