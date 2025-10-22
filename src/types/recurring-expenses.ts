import type { ViewType } from './view'

export interface EssentialExpenseCategory {
  id: number
  name: string
  category_name: string
  category_id: number
  category_color: string
  value: string
}

export type { ViewType }

export interface EssentialExpenseAllocation {
  id: number
  category_id: number
  person: string
  percentage: number
  amount: number
}

export interface ApiResponse<T = any> {
  data: T
  message: string
  success: boolean
}

export interface EssentialExpenseCategoryAllocation {
  allocation_id: number
  category_id: number
  category_name: string
  total_amount: number
  expense_name: string
  percentage: number
  allocated_amount: number
}

export interface EssentialExpenseAllocation {
  person_id: number,
  person_name: string,
  categories: EssentialExpenseCategoryAllocation[]
}

export interface UpdateEssentialValueExpense {
  expenseId: string
  value: number
}

export interface UpdateEssentialValuesPayload {
  userId: string
  expenses: UpdateEssentialValueExpense[]
}

export interface UpdateEssentialValuesResponse {
  success: boolean
  data: EssentialExpenseCategory[]
  message: string
  updated_count: number
}

export interface UpdateAllocationPercentage {
  allocationId: number
  percentage: number
}

export interface UpdateAllocationPercentagesPayload {
  userId: string
  allocations: UpdateAllocationPercentage[]
}

export interface UpdateAllocationPercentagesResponse {
  success: boolean
  data: Array<{
    id: number
    expense_base_id: string
    person_id: string
    percentage: string
    participant_name: string
  }>
  message: string
  updated_count: number
}