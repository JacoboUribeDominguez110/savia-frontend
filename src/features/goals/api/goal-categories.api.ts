import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'

export interface GoalCategoryDto {
  id: number
  name: string
  label: string
  icon: string | null
  is_base: boolean
}

export const fetchGoalCategories = () =>
  webServices.GetData<ApiResponse<GoalCategoryDto[]>>({ endpoint: '/api/goals/categories' })

export const createGoalCategory = (label: string, icon?: string | null) =>
  webServices.SetData<ApiResponse<GoalCategoryDto>>({
    endpoint: '/api/goals/categories',
    method: 'POST',
    data: { label, icon: icon ?? null },
  })

export const updateGoalCategory = (id: number, label: string, icon: string | null, oldName: string) =>
  webServices.SetData<ApiResponse<GoalCategoryDto>>({
    endpoint: `/api/goals/categories/${id}`,
    method: 'PUT',
    data: { label, icon, old_name: oldName },
  })

export const deleteGoalCategory = (id: number, name: string, force = false) =>
  webServices.SetData<ApiResponse<{ count?: number }>>({
    endpoint: `/api/goals/categories/${id}?name=${encodeURIComponent(name)}&force=${force}`,
    method: 'DELETE',
  })
