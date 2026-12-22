import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'

export interface GoalOverride {
  id: number
  goal_id: string
  user_id: string
  month_year: string
  amount: number
  created_at: string
  updated_at: string
}

export const fetchGoalOverrides = (monthYear: string) =>
  webServices.GetData<ApiResponse<GoalOverride[]>>({
    endpoint: `/api/goals/overrides?month_year=${monthYear}`,
  })

export const upsertGoalOverride = (goalId: string, monthYear: string, amount: number) =>
  webServices.SetData<ApiResponse<GoalOverride>>({
    endpoint: `/api/goals/overrides/${goalId}`,
    method: 'PUT',
    data: { month_year: monthYear, amount },
  })

export const deleteGoalOverride = (goalId: string, monthYear: string) =>
  webServices.SetData<ApiResponse<null>>({
    endpoint: `/api/goals/overrides/${goalId}/${monthYear}`,
    method: 'DELETE',
  })
