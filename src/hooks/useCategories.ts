import { useState, useEffect } from 'react'
import { subscribeToCategories } from '@/lib/firestore/categories'
import type { Category } from '@/types'

export function useCategories(userId: string | null) {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!userId) {
      setCategories([])
      setLoading(false)
      return
    }

    setLoading(true)
    const unsubscribe = subscribeToCategories(
      userId,
      (data) => {
        setCategories(data)
        setLoading(false)
      },
      (err) => {
        setError(err)
        setLoading(false)
      },
    )

    return unsubscribe
  }, [userId])

  return { categories, loading, error }
}
