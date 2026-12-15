import { useState, useEffect } from 'react'
import { fetchComparison, fetchHistoricalComparison } from '../api/expenses.api'
import { useSelector } from 'react-redux'
import type { RootState } from '../../../store'
import type { ComparisonResult } from '../api/expenses.api'

export const useComparison = (monthYear?: string, refreshKey = 0) => {
  const userId = useSelector((state: RootState) => state.shared.user_id)
  const transactionsTick = useSelector((state: RootState) => state.shared.transactionsTick)
  const [data, setData] = useState<ComparisonResult | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const currentMonthYear = (() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  })()

  const isCurrentMonth = !monthYear || monthYear === currentMonthYear

  useEffect(() => {
    if (!userId) return
    setIsLoading(true)
    setData(null)
    const request = isCurrentMonth
      ? fetchComparison(userId)
      : fetchHistoricalComparison(monthYear!)
    request
      .then(res => { if (res.success) setData(res.data) })
      .catch(() => {})
      .finally(() => setIsLoading(false))
  }, [userId, monthYear, isCurrentMonth, refreshKey, transactionsTick])

  return { data, isLoading }
}
