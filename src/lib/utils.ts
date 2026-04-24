import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Timestamp } from 'firebase/firestore'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Lenient answer checking:
 * - case-insensitive
 * - trims whitespace
 * - strips trailing punctuation
 * - supports multiple valid translations separated by / or ;
 */
export function checkAnswer(input: string, translation: string): boolean {
  const normalize = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .replace(/[.,!?;]+$/, '')

  const userAnswer = normalize(input)
  if (!userAnswer) return false

  const validAnswers = translation
    .split(/[/;]/)
    .map((t) => normalize(t))
    .filter(Boolean)

  return validAnswers.some((valid) => valid === userAnswer)
}

export function shuffleArray<T>(arr: T[]): T[] {
  const result = [...arr]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function formatDate(timestamp: Timestamp | null | undefined): string {
  if (!timestamp) return ''
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(
    timestamp.toDate(),
  )
}
