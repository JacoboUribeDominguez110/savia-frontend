import webServices from '../../../utils/webservices'

import type { ScheduledExpense, VariableExpense, CategoryExpensesGroup } from '../../../types/expenses'
import type { ApiResponse } from '../../../types/api'

export interface ComparisonItem {
  category_id:     string | null
  category_name:   string
  category_color:  string | null
  budgeted:        number
  spent:           number
  difference:      number
  percentage_used: number | null
}

export interface ComparisonResult {
  period:         string
  total_budgeted: number
  total_spent:    number
  rows:           ComparisonItem[]
}

export const fetchComparison = (userId: string) =>
  webServices.GetData<ApiResponse<ComparisonResult>>({
    endpoint: `/api/expenses/comparison/${userId}`,
  })

export interface AllExpensesResponse {
    scheduledExpenses: ScheduledExpense[]
    variableExpenses: VariableExpense[]
    expensesByCategory?: CategoryExpensesGroup[]
}

export const fetchAllExpenses = (userId: string) =>
    webServices.GetData<ApiResponse<AllExpensesResponse>>({
        endpoint: `/api/expenses/${userId}`,
    })

export interface ArchivedBudget {
    id: number
    name: string
    type: 'scheduled' | 'variable'
}

export const fetchArchivedBudgets = (userId: string) =>
    webServices.GetData<ApiResponse<ArchivedBudget[]>>({
        endpoint: `/api/expenses/archived/${userId}`,
    })

interface ScheduledExpenseResponse {
    success: boolean
    data: ScheduledExpense
    message: string
}

interface DeleteResponse {
    success: boolean
    message: string
}

export interface CreateScheduledExpensePayload {
    name: string
    amount: number
    due_day: 1 | 15 | null
    percentage: number
    user_id: string
    category_id?: number
}

export interface UpdateScheduledExpensePayload {
    name: string
    amount: number
    due_day: 1 | 15 | null
    percentage: number
    user_id: string
    category_id?: number
}

export const createScheduledExpense = (data: CreateScheduledExpensePayload) =>
    webServices.SetData<ScheduledExpenseResponse>({
        endpoint: '/api/expenses/scheduled',
        method: 'POST',
        data,
    })

export const updateScheduledExpense = (id: string | number, data: UpdateScheduledExpensePayload) =>
    webServices.SetData<ScheduledExpenseResponse>({
        endpoint: `/api/expenses/scheduled/${id}`,
        method: 'PATCH',
        data,
    })

export const deleteScheduledExpense = (id: number) =>
    webServices.SetData<DeleteResponse>({
        endpoint: `/api/expenses/scheduled/${id}`,
        method: 'DELETE',
    })

export interface CreateVariableExpensePayload {
    name: string
    unit_value: number
    category_id: number
    user_id: string
    quantity?: number
    expense_date?: string
    description?: string
}

export const createVariableExpense = (data: CreateVariableExpensePayload) =>
    webServices.SetData<{ success: boolean; data: { id: number }; message: string }>({
        endpoint: '/api/expenses/variable',
        method: 'POST',
        data,
    })

export const updateVariableExpense = (id: number, data: { name: string; unit_value: number; quantity: number; category_id?: number }) =>
    webServices.SetData<DeleteResponse>({
        endpoint: `/api/expenses/variable/${id}`,
        method: 'PATCH',
        data,
    })

export const deleteVariableExpense = (id: number) =>
    webServices.SetData<DeleteResponse>({
        endpoint: `/api/expenses/variable/${id}`,
        method: 'DELETE',
    })

export interface BudgetTransactionItem {
    id:          string
    name:        string
    value:       number
    date:        string
    budget_name: string | null
}

export const fetchCategoryTransactions = (
    userId: string,
    categoryId: string | null,
    year: number,
    month: number,
) =>
    webServices.GetData<ApiResponse<BudgetTransactionItem[]>>({
        endpoint: `/api/expenses/category-transactions/${userId}`,
        params: {
            year:        String(year),
            month:       String(month),
            ...(categoryId ? { category_id: categoryId } : {}),
        },
    })

export const fetchContribution = (expenseId: number, month: string) =>
  webServices.GetData<ApiResponse<{ amount: number | null }>>({
    endpoint: `/api/expenses/scheduled/${expenseId}/contribution`,
    params: { month },
  })

export const upsertContribution = (expenseId: number, month: string, amount: number) =>
  webServices.SetData<ApiResponse<{ amount: number }>>({
    endpoint: `/api/expenses/scheduled/${expenseId}/contribution`,
    method: 'PUT',
    data: { month, amount },
  })

export const fetchPocketContribution = (pocketId: string, month: string) =>
  webServices.GetData<ApiResponse<{ total: number }>>({
    endpoint: `/api/expenses/pocket-contribution/${pocketId}`,
    params: { month },
  })

export const fetchHistoricalComparison = (monthYear: string) =>
    webServices.GetData<ApiResponse<ComparisonResult>>({
        endpoint: `/api/expenses/comparison/history/${monthYear}`,
    })

export interface BudgetSnapshotItem {
    budget_id:      number
    budget_type:    'scheduled' | 'variable'
    name:           string
    amount:         number
    category_name:  string | null
    category_color: string | null
    manually_edited: boolean
}

export const fetchSnapshotsForEdit = (monthYear: string) =>
    webServices.GetData<ApiResponse<BudgetSnapshotItem[]>>({
        endpoint: `/api/expenses/snapshots/${monthYear}`,
    })

export const updateSnapshotAmount = (
    monthYear: string,
    budgetId: number,
    budgetType: 'scheduled' | 'variable',
    amount: number,
) =>
    webServices.SetData<ApiResponse<null>>({
        endpoint: '/api/expenses/snapshots',
        method: 'PATCH',
        data: { month_year: monthYear, budget_id: budgetId, budget_type: budgetType, amount },
    })
