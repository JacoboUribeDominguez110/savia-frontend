import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'

export type GoalTerm = 'short' | 'medium' | 'long'

export type EmergencyFundStatus = 'critical' | 'low' | 'good' | 'excellent'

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
  is_emergency_fund: boolean
  is_archived: boolean
  is_idea?: boolean
  pocket_id: string | null
  start_month?: string | null
  idea_category?: string | null
  idea_deadline?: string | null
  idea_interest_rate?: number | null
  priority_score?: number | null
  created_at: string
  updated_at: string
}

export interface EmergencyFundDto {
  goal: GoalDto | null
  coverage_months: number
  monthly_fixed_expenses: number
  target_amount: number
  target_months: number
  status: EmergencyFundStatus
}

export interface CreateGoalPayload {
  title: string
  description?: string | null
  amount?: number | null
  current_amount?: number
  monthly_savings?: number | null
  target_date?: string | null
  term: GoalTerm
  start_month?: string | null
  is_idea?: boolean
  idea_category?: string | null
  idea_deadline?: string | null
  idea_interest_rate?: number | null
  priority_score?: number | null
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
  is_archived?: boolean
  is_idea?: boolean
  pocket_id?: string | null
  start_month?: string | null
  idea_category?: string | null
  idea_deadline?: string | null
  idea_interest_rate?: number | null
  priority_score?: number | null
}

export const fetchGoals = () =>
  webServices.GetData<ApiResponse<GoalDto[]>>({ endpoint: '/api/goals' })

export const fetchArchivedGoals = () =>
  webServices.GetData<ApiResponse<GoalDto[]>>({ endpoint: '/api/goals/archived' })

export const createGoal = (data: CreateGoalPayload) =>
  webServices.SetData<ApiResponse<GoalDto>>({ endpoint: '/api/goals', method: 'POST', data })

export const updateGoal = (id: string, data: UpdateGoalPayload) =>
  webServices.SetData<ApiResponse<GoalDto>>({ endpoint: `/api/goals/${id}`, method: 'PATCH', data })

export const deleteGoal = (id: string) =>
  webServices.SetData<ApiResponse<void>>({ endpoint: `/api/goals/${id}`, method: 'DELETE' })

export const fetchEmergencyFund = () =>
  webServices.GetData<ApiResponse<EmergencyFundDto>>({ endpoint: '/api/goals/emergency-fund' })

export const markGoalAsEmergencyFund = (id: string) =>
  webServices.SetData<ApiResponse<GoalDto>>({ endpoint: `/api/goals/${id}/emergency-fund`, method: 'PATCH', data: {} })

export const unmarkGoalAsEmergencyFund = () =>
  webServices.SetData<ApiResponse<void>>({ endpoint: '/api/goals/emergency-fund', method: 'DELETE', data: {} })

export const fetchGoalIdeas = () =>
  webServices.GetData<ApiResponse<GoalDto[]>>({ endpoint: '/api/goals/ideas' })
