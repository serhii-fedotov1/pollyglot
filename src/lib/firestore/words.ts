import {
  collection,
  doc,
  updateDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  writeBatch,
  increment,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { Word } from '@/types'
import type { WordInput } from '@/lib/validation'

function wordsRef(userId: string, categoryId: string) {
  return collection(db, 'users', userId, 'categories', categoryId, 'words')
}

function wordRef(userId: string, categoryId: string, wordId: string) {
  return doc(db, 'users', userId, 'categories', categoryId, 'words', wordId)
}

function categoryRef(userId: string, categoryId: string) {
  return doc(db, 'users', userId, 'categories', categoryId)
}

export function subscribeToWords(
  userId: string,
  categoryId: string,
  onData: (words: Word[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const q = query(wordsRef(userId, categoryId), orderBy('createdAt', 'desc'))
  return onSnapshot(
    q,
    (snapshot) => {
      const words = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Word)
      onData(words)
    },
    onError,
  )
}

export async function createWord(
  userId: string,
  categoryId: string,
  data: WordInput,
): Promise<string> {
  const batch = writeBatch(db)

  const newWordRef = doc(wordsRef(userId, categoryId))
  batch.set(newWordRef, {
    ...data,
    timesReviewed: 0,
    timesCorrect: 0,
    createdAt: serverTimestamp(),
  })

  batch.update(categoryRef(userId, categoryId), {
    wordCount: increment(1),
    updatedAt: serverTimestamp(),
  })

  await batch.commit()
  return newWordRef.id
}

export async function createWordsBulk(
  userId: string,
  categoryId: string,
  words: WordInput[],
): Promise<void> {
  const batch = writeBatch(db)

  for (const word of words) {
    const newWordRef = doc(wordsRef(userId, categoryId))
    batch.set(newWordRef, {
      ...word,
      timesReviewed: 0,
      timesCorrect: 0,
      createdAt: serverTimestamp(),
    })
  }

  batch.update(categoryRef(userId, categoryId), {
    wordCount: increment(words.length),
    updatedAt: serverTimestamp(),
  })

  await batch.commit()
}

export async function updateWord(
  userId: string,
  categoryId: string,
  wordId: string,
  data: Partial<WordInput>,
): Promise<void> {
  await updateDoc(wordRef(userId, categoryId, wordId), data)
}

export async function deleteWord(
  userId: string,
  categoryId: string,
  wordId: string,
): Promise<void> {
  const batch = writeBatch(db)
  batch.delete(wordRef(userId, categoryId, wordId))
  batch.update(categoryRef(userId, categoryId), {
    wordCount: increment(-1),
    updatedAt: serverTimestamp(),
  })
  await batch.commit()
}

export interface StatUpdate {
  wordId: string
  correct: boolean
  interval?: number
  nextReviewAt?: Timestamp
}

export async function batchUpdateStats(
  userId: string,
  categoryId: string,
  updates: StatUpdate[],
): Promise<void> {
  const batch = writeBatch(db)
  for (const { wordId, correct, interval, nextReviewAt } of updates) {
    batch.update(wordRef(userId, categoryId, wordId), {
      timesReviewed: increment(1),
      ...(correct && { timesCorrect: increment(1) }),
      ...(interval !== undefined && { interval }),
      ...(nextReviewAt !== undefined && { nextReviewAt }),
    })
  }
  await batch.commit()
}
