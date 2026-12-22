import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'

export interface GoalHistoryItem {
  goal_id: string
  month_year: string
  title: string
  term: string
  target_amount: number | null
  monthly_savings: number | null
  contributed_this_month: number
  total_contributed: number
}

export const fetchGoalHistory = (monthYear: string) =>
  webServices.GetData<ApiResponse<GoalHistoryItem[]>>({
    endpoint: `/api/goals/history?month_year=${monthYear}`,
  })
