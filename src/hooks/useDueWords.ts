import { useMemo } from 'react'
import { useWords } from '@/hooks/useWords'
import type { Word } from '@/types'

function isDue(word: Word): boolean {
  if (!word.nextReviewAt) return true
  return word.nextReviewAt.toDate() <= new Date()
}

export function useDueWords(userId: string, categoryId: string | null) {
  const { words, loading, error } = useWords(userId, categoryId)
  const dueWords = useMemo(() => words.filter(isDue), [words])
  return { dueWords, dueCount: dueWords.length, loading, error }
}
