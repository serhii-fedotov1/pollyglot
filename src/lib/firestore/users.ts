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

export async function updateStreak(userId: string): Promise<void> {
  const ref = userRef(userId)
  const snap = await getDoc(ref)
  const data = snap.exists() ? snap.data() : {}

  const today = new Date().toISOString().slice(0, 10)

  // Idempotent: already recorded a round today
  if ((data.lastStudyDate as string | undefined) === today) return

  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = yesterday.toISOString().slice(0, 10)

  const current = (data.currentStreak as number | undefined) ?? 0
  const longest = (data.longestStreak as number | undefined) ?? 0
  const history = (data.streakHistory as string[] | undefined) ?? []

  const newStreak = data.lastStudyDate === yesterdayStr ? current + 1 : 1
  const newLongest = Math.max(longest, newStreak)
  const newHistory = [...new Set([...history, today])].sort().slice(-7)

  const streakFields = {
    currentStreak: newStreak,
    longestStreak: newLongest,
    lastStudyDate: today,
    streakHistory: newHistory,
  }

  if (snap.exists()) {
    await updateDoc(ref, streakFields)
  } else {
    await setDoc(ref, streakFields)
  }
}
