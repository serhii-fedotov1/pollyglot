import { Timestamp } from 'firebase/firestore'

export interface UserProfile {
  email: string
  displayName: string
  createdAt: Timestamp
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
}

export interface Word {
  id: string
  term: string
  translation: string
  exampleSentence?: string
  notes?: string
  createdAt: Timestamp
  timesReviewed: number
  timesCorrect: number
}

export type RoundDirection = 'en-to-native' | 'native-to-en'

export interface RoundResult {
  word: Word
  correct: boolean
  userAnswer: string
}
