import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'

export type GoalTerm = 'short' | 'medium' | 'long'

export interface GoalDto {
  id: string
  user_id: string
  title: string
  description: string | null
  amount: number | null
  current_amount: number
  monthly_savings: number | null
  target_date: string | null
  term: GoalTerm
  sort_order: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CreateGoalPayload {
  title: string
  description?: string | null
  amount?: number | null
  current_amount?: number
  monthly_savings?: number | null
  target_date?: string | null
  term: GoalTerm
}

export interface UpdateGoalPayload {
  title?: string
  description?: string | null
  amount?: number | null
  current_amount?: number | null
  monthly_savings?: number | null
  target_date?: string | null
  term?: GoalTerm
  is_active?: boolean
}

export const fetchGoals = () =>
  webServices.GetData<ApiResponse<GoalDto[]>>({ endpoint: '/api/goals' })

export const createGoal = (data: CreateGoalPayload) =>
  webServices.SetData<ApiResponse<GoalDto>>({ endpoint: '/api/goals', method: 'POST', data })

export const updateGoal = (id: string, data: UpdateGoalPayload) =>
  webServices.SetData<ApiResponse<GoalDto>>({ endpoint: `/api/goals/${id}`, method: 'PATCH', data })

export const deleteGoal = (id: string) =>
  webServices.SetData<ApiResponse<void>>({ endpoint: `/api/goals/${id}`, method: 'DELETE' })
