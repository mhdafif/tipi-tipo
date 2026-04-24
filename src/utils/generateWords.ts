import { wordList } from './wordList'

export function generateWords(count: number): string[] {
  const shuffled = [...wordList].sort(() => Math.random() - 0.5)
  if (count <= shuffled.length) return shuffled.slice(0, count)
  const result: string[] = []
  while (result.length < count) result.push(...shuffled)
  return result.slice(0, count)
}
