import { wordList } from './wordList'
import { wordListId } from './wordListId'

export type Language = 'en' | 'id'

const lists: Record<Language, string[]> = {
  en: wordList as string[],
  id: wordListId,
}

export function generateWords(count: number, lang: Language = 'en'): string[] {
  const source = lists[lang]
  const shuffled = [...source].sort(() => Math.random() - 0.5)
  if (count <= shuffled.length) return shuffled.slice(0, count)
  const result: string[] = []
  while (result.length < count) result.push(...shuffled)
  return result.slice(0, count)
}
