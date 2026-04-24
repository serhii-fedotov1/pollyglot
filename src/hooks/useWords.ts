import { useState, useEffect } from 'react'
import { subscribeToWords } from '@/lib/firestore/words'
import type { Word } from '@/types'

export function useWords(userId: string | null, categoryId: string | null) {
  const [words, setWords] = useState<Word[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!userId || !categoryId) {
      setWords([])
      setLoading(false)
      return
    }

    setLoading(true)
    const unsubscribe = subscribeToWords(
      userId,
      categoryId,
      (data) => {
        setWords(data)
        setLoading(false)
      },
      (err) => {
        setError(err)
        setLoading(false)
      },
    )

    return unsubscribe
  }, [userId, categoryId])

  return { words, loading, error }
}
