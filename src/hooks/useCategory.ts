import { useState, useEffect } from 'react'
import { subscribeToCategory } from '@/lib/firestore/categories'
import type { Category } from '@/types'

export function useCategory(userId: string | null, categoryId: string | null) {
  const [category, setCategory] = useState<Category | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!userId || !categoryId) {
      setCategory(null)
      setLoading(false)
      return
    }

    setLoading(true)
    const unsubscribe = subscribeToCategory(
      userId,
      categoryId,
      (data) => {
        setCategory(data)
        setLoading(false)
      },
      (err) => {
        setError(err)
        setLoading(false)
      },
    )

    return unsubscribe
  }, [userId, categoryId])

  return { category, loading, error }
}
