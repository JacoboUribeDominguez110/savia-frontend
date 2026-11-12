import { useState, useEffect } from 'react'
import { fetchEmergencyFund } from '../../goals/api/goals.api'
import type { EmergencyFundDto } from '../../goals/api/goals.api'

export const useEmergencyFund = () => {
  const [data, setData] = useState<EmergencyFundDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchEmergencyFund()
      .then(res => { if (res.success) setData(res.data) })
      .catch(() => {})
      .finally(() => setIsLoading(false))
  }, [])

  return { data, isLoading }
}
