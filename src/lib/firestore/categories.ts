import {
  collection,
  doc,
  addDoc,
  updateDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  getDocs,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { Category } from '@/types'
import type { CategoryInput } from '@/lib/validation'
import type { MasteryCounts } from '@/lib/mastery'

function categoriesRef(userId: string) {
  return collection(db, 'users', userId, 'categories')
}

function categoryRef(userId: string, categoryId: string) {
  return doc(db, 'users', userId, 'categories', categoryId)
}

export function subscribeToCategories(
  userId: string,
  onData: (categories: Category[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const q = query(categoriesRef(userId), orderBy('createdAt', 'desc'))
  return onSnapshot(
    q,
    (snapshot) => {
      const categories = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Category)
      onData(categories)
    },
    onError,
  )
}

export function subscribeToCategory(
  userId: string,
  categoryId: string,
  onData: (category: Category | null) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    categoryRef(userId, categoryId),
    (snapshot) => {
      onData(snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as Category) : null)
    },
    onError,
  )
}

export async function createCategory(userId: string, data: CategoryInput): Promise<string> {
  const ref = await addDoc(categoriesRef(userId), {
    ...data,
    wordCount: 0,
    masteryNew: 0,
    masteryLearning: 0,
    masteryFamiliar: 0,
    masteryMastered: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return ref.id
}

export async function updateCategory(
  userId: string,
  categoryId: string,
  data: Partial<CategoryInput>,
): Promise<void> {
  await updateDoc(categoryRef(userId, categoryId), {
    ...data,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteCategory(userId: string, categoryId: string): Promise<void> {
  const wordsSnapshot = await getDocs(
    collection(db, 'users', userId, 'categories', categoryId, 'words'),
  )
  const batch = writeBatch(db)
  wordsSnapshot.docs.forEach((d) => batch.delete(d.ref))
  batch.delete(categoryRef(userId, categoryId))
  await batch.commit()
}

/** Writes mastery counts directly to a category document (used for lazy migration). */
export async function updateCategoryMasteryRaw(
  userId: string,
  categoryId: string,
  counts: MasteryCounts,
): Promise<void> {
  await updateDoc(categoryRef(userId, categoryId), {
    masteryNew: counts.new,
    masteryLearning: counts.learning,
    masteryFamiliar: counts.familiar,
    masteryMastered: counts.mastered,
  })
}
