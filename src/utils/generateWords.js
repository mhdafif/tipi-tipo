import { wordList } from './wordList'

/**
 * Returns an array of `count` randomly picked words from the word list.
 * For time mode, pick a large buffer (e.g., 200 words).
 */
export function generateWords(count) {
  const shuffled = [...wordList].sort(() => Math.random() - 0.5)
  // If count > list length, allow repeats
  if (count <= shuffled.length) return shuffled.slice(0, count)
  const result = []
  while (result.length < count) result.push(...shuffled)
  return result.slice(0, count)
}
