import { Timestamp } from 'firebase/firestore'

export interface UserProfile {
  email: string
  displayName: string
  createdAt: Timestamp
  currentStreak?: number
  longestStreak?: number
  lastStudyDate?: string   // YYYY-MM-DD ISO date
  streakHistory?: string[] // up to 7 ISO dates of recent study days
}

export interface Category {
  id: string
  name: string
  description?: string
  color?: string
  termLanguage?: string
  createdAt: Timestamp
  updatedAt: Timestamp
  wordCount: number
  // Denormalized mastery counts — optional for backward compat with pre-feature categories
  masteryNew?: number
  masteryLearning?: number
  masteryFamiliar?: number
  masteryMastered?: number
}

export interface Word {
  id: string
  categoryId: string
  term: string
  translation: string
  exampleSentence?: string
  notes?: string
  createdAt: Timestamp
  timesReviewed: number
  timesCorrect: number
  interval?: number        // days until next review; absent on new words
  nextReviewAt?: Timestamp // when this word is next due; absent = always due
}

export type RoundDirection = 'en-to-native' | 'native-to-en'

export type GameMode = 'typed' | 'multiple-choice' | 'listening' | 'dictation'
// Future: | 'cloze' | 'self-graded'

export interface RoundResult {
  word: Word
  correct: boolean
  userAnswer: string
}
