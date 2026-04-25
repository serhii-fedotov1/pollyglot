import {
  collection,
  doc,
  getDocs,
  updateDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  writeBatch,
  increment,
  type FieldValue,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { getMasteryLevel, type MasteryLevel } from '@/lib/mastery'
import type { Word } from '@/types'
import type { WordInput } from '@/lib/validation'

const levelToField: Record<MasteryLevel, string> = {
  new: 'masteryNew',
  learning: 'masteryLearning',
  familiar: 'masteryFamiliar',
  mastered: 'masteryMastered',
}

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
      const words = snapshot.docs.map((d) => ({ id: d.id, categoryId, ...d.data() }) as Word)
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
    masteryNew: increment(1),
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
    masteryNew: increment(words.length),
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
  word: Word,
): Promise<void> {
  const level = getMasteryLevel(word)
  const batch = writeBatch(db)
  batch.delete(wordRef(userId, categoryId, word.id))
  batch.update(categoryRef(userId, categoryId), {
    wordCount: increment(-1),
    [levelToField[level]]: increment(-1),
    updatedAt: serverTimestamp(),
  })
  await batch.commit()
}

export interface StatUpdate {
  word: Word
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

  // Per-word stat updates
  for (const { word, correct, interval, nextReviewAt } of updates) {
    batch.update(wordRef(userId, categoryId, word.id), {
      timesReviewed: increment(1),
      ...(correct && { timesCorrect: increment(1) }),
      ...(interval !== undefined && { interval }),
      ...(nextReviewAt !== undefined && { nextReviewAt }),
    })
  }

  // Compute mastery tier transitions and write category counter deltas
  const delta: Record<MasteryLevel, number> = { new: 0, learning: 0, familiar: 0, mastered: 0 }
  for (const { word, correct } of updates) {
    const oldLevel = getMasteryLevel(word)
    const newLevel = getMasteryLevel({
      timesReviewed: word.timesReviewed + 1,
      timesCorrect: word.timesCorrect + (correct ? 1 : 0),
    })
    if (oldLevel !== newLevel) {
      delta[oldLevel]--
      delta[newLevel]++
    }
  }

  const catUpdate: Record<string, FieldValue> = {}
  for (const level of Object.keys(delta) as MasteryLevel[]) {
    if (delta[level] !== 0) catUpdate[levelToField[level]] = increment(delta[level])
  }
  if (Object.keys(catUpdate).length > 0) {
    batch.update(categoryRef(userId, categoryId), catUpdate)
  }

  await batch.commit()
}

export async function fetchWordsByCategories(
  userId: string,
  categoryIds: string[],
): Promise<Word[]> {
  const snapshots = await Promise.all(
    categoryIds.map((catId) => getDocs(wordsRef(userId, catId))),
  )
  return snapshots.flatMap((snap, i) =>
    snap.docs.map((d) => ({ id: d.id, categoryId: categoryIds[i], ...d.data() }) as Word),
  )
}
