import { useState, useEffect } from 'react'
import { fetchComparison } from '../api/expenses.api'
import { useSelector } from 'react-redux'
import type { RootState } from '../../../store'
import type { ComparisonResult } from '../api/expenses.api'

export const useComparison = () => {
  const userId = useSelector((state: RootState) => state.shared.user_id)
  const [data, setData] = useState<ComparisonResult | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!userId) return
    setIsLoading(true)
    fetchComparison(userId)
      .then(res => { if (res.success) setData(res.data) })
      .catch(() => {})
      .finally(() => setIsLoading(false))
  }, [userId])

  return { data, isLoading }
}
