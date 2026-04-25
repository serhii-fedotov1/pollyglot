import { useMemo } from 'react'
import type { Word } from '@/types'

function isDue(word: Word): boolean {
  if (!word.nextReviewAt) return true
  return word.nextReviewAt.toDate() <= new Date()
}

export function useDueWords(words: Word[]) {
  const dueWords = useMemo(() => words.filter(isDue), [words])
  return { dueWords, dueCount: dueWords.length }
}
