import { doc, getDoc, setDoc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase'

function userRef(userId: string) {
  return doc(db, 'users', userId)
}

export async function getUserProfile(userId: string): Promise<{ displayName?: string } | null> {
  const snap = await getDoc(userRef(userId))
  return snap.exists() ? (snap.data() as { displayName?: string }) : null
}

export async function createUserProfile(
  userId: string,
  data: { email: string; displayName: string },
): Promise<void> {
  await setDoc(userRef(userId), { ...data, createdAt: serverTimestamp() })
}

export async function updateUserProfile(
  userId: string,
  data: Partial<{ displayName: string }>,
): Promise<void> {
  await updateDoc(userRef(userId), data)
}

export async function deleteUserProfile(userId: string): Promise<void> {
  await deleteDoc(userRef(userId))
}
