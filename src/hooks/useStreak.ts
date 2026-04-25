import { useEffect, useState } from 'react'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { useAuthStore } from '@/stores/authStore'

interface StreakData {
  currentStreak: number
  longestStreak: number
  streakHistory: string[]
  loading: boolean
}

export function useStreak(): StreakData {
  const { user } = useAuthStore()
  const [currentStreak, setCurrentStreak] = useState(0)
  const [longestStreak, setLongestStreak] = useState(0)
  const [streakHistory, setStreakHistory] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }

    const unsub = onSnapshot(doc(db, 'users', user.uid), (snap) => {
      if (snap.exists()) {
        const data = snap.data()
        setCurrentStreak((data.currentStreak as number | undefined) ?? 0)
        setLongestStreak((data.longestStreak as number | undefined) ?? 0)
        setStreakHistory((data.streakHistory as string[] | undefined) ?? [])
      }
      setLoading(false)
    })

    return unsub
  }, [user])

  return { currentStreak, longestStreak, streakHistory, loading }
}
