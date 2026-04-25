import { Timestamp } from 'firebase/firestore'

/**
 * Compute the next SRS interval and review timestamp for one word.
 *
 * Algorithm (simplified SM-2):
 *   Correct   → newInterval = max(currentInterval, 1) × 2.5, capped at 30 days
 *   Incorrect → newInterval = 0.5 days (~12 h)
 *
 * Words with no prior interval (new words) are treated as interval = 0,
 * so the first correct answer yields 1 × 2.5 = 2.5 days.
 */
export function computeNextReview(
  currentInterval: number | undefined,
  correct: boolean,
): { interval: number; nextReviewAt: Timestamp } {
  const base = currentInterval ?? 0
  const newInterval = correct
    ? Math.min(Math.max(base, 1) * 2.5, 30)
    : 0.5
  const nextReviewAt = Timestamp.fromMillis(Date.now() + newInterval * 86_400_000)
  return { interval: newInterval, nextReviewAt }
}
