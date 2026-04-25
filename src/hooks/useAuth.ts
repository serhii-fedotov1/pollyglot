import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  updatePassword,
  deleteUser,
} from 'firebase/auth'
import { auth, getFirebaseErrorMessage } from '@/lib/firebase'
import { createUserProfile, deleteUserProfile } from '@/lib/firestore/users'
import { useAuthStore } from '@/stores/authStore'

export function useAuth() {
  const { user, loading } = useAuthStore()

  async function signUp(email: string, password: string, displayName: string) {
    const credential = await createUserWithEmailAndPassword(auth, email, password)
    // Write user profile in the background — don't block navigation on Firestore
    createUserProfile(credential.user.uid, { email, displayName }).catch((err: unknown) => {
      console.warn('Failed to write user profile to Firestore:', err)
    })
    return credential.user
  }

  async function signIn(email: string, password: string) {
    const credential = await signInWithEmailAndPassword(auth, email, password)
    return credential.user
  }

  async function signOut() {
    await firebaseSignOut(auth)
  }

  async function resetPassword(email: string) {
    await sendPasswordResetEmail(auth, email)
  }

  async function changePassword(newPassword: string) {
    if (!user) throw new Error('Not authenticated')
    await updatePassword(user, newPassword)
  }

  async function deleteAccount() {
    if (!user) throw new Error('Not authenticated')
    await deleteUserProfile(user.uid)
    await deleteUser(user)
  }

  function getErrorMessage(error: unknown): string {
    if (error && typeof error === 'object' && 'code' in error) {
      return getFirebaseErrorMessage(String((error as { code: string }).code))
    }
    return 'Something went wrong. Please try again.'
  }

  return { user, loading, signUp, signIn, signOut, resetPassword, changePassword, deleteAccount, getErrorMessage }
}
