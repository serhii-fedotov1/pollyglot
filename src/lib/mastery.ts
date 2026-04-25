import type { Word } from '@/types'

export type MasteryLevel = 'new' | 'learning' | 'familiar' | 'mastered'

export interface MasteryCounts {
  new: number
  learning: number
  familiar: number
  mastered: number
}

/**
 * Derives a mastery tier from a word's review stats.
 *
 * Tier table (evaluated top-down):
 *   new      — 0 reviews
 *   mastered — ≥15 reviews AND accuracy ≥85%
 *   familiar — 5–14 reviews AND accuracy ≥60%
 *   learning — everything else
 */
export function getMasteryLevel(
  word: Pick<Word, 'timesReviewed' | 'timesCorrect'>,
): MasteryLevel {
  const { timesReviewed, timesCorrect } = word
  if (timesReviewed === 0) return 'new'
  const accuracy = timesCorrect / timesReviewed
  if (timesReviewed >= 15 && accuracy >= 0.85) return 'mastered'
  if (timesReviewed >= 5 && timesReviewed <= 14 && accuracy >= 0.6) return 'familiar'
  return 'learning'
}

/** Tallies how many words fall into each mastery tier. */
export function getMasteryCounts(
  words: Pick<Word, 'timesReviewed' | 'timesCorrect'>[],
): MasteryCounts {
  const counts: MasteryCounts = { new: 0, learning: 0, familiar: 0, mastered: 0 }
  for (const word of words) counts[getMasteryLevel(word)]++
  return counts
}
