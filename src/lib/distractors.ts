import type { Word, RoundDirection } from '@/types'
import { shuffleArray } from '@/lib/utils'

/**
 * Returns `count` distractor answer strings sampled randomly from `allWords`,
 * excluding the correct word. For 'en-to-native', distractors are translations;
 * for 'native-to-en', they are terms.
 */
export function getDistractors(
  allWords: Word[],
  correctWord: Word,
  direction: RoundDirection,
  count = 3,
): string[] {
  const pool = allWords
    .filter((w) => w.id !== correctWord.id)
    .map((w) => (direction === 'en-to-native' ? w.translation : w.term))
  return shuffleArray(pool).slice(0, count)
}

/**
 * Returns an array of option strings (correct answer + distractors) shuffled
 * into random order. Safe for small categories: returns however many words are
 * available (minimum 1).
 */
export function generateOptions(
  allWords: Word[],
  correctWord: Word,
  direction: RoundDirection,
): string[] {
  const correct = direction === 'en-to-native' ? correctWord.translation : correctWord.term
  const distractors = getDistractors(allWords, correctWord, direction, 3)
  return shuffleArray([correct, ...distractors])
}
