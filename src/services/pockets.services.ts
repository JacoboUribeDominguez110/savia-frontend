import webServices from '../utils/webservices'

import type { ApiResponse } from '../types/api'

export interface PocketExpenseItem {
  id: string
  name: string
  amount: number
  pocket_id: string | null
  pocket_name: string | null
  type: 'scheduled' | 'variable' | 'debt' | 'goal'
}

export interface AllPocketExpenses {
  scheduled: PocketExpenseItem[]
  variable: PocketExpenseItem[]
  debts: PocketExpenseItem[]
  goals: PocketExpenseItem[]
}

export const createPocket = (name: string) =>
  webServices.SetData<ApiResponse<{ id: string; name: string }>>({
    endpoint: '/api/pockets',
    method: 'POST',
    data: { name },
  })

export const deletePocket = (pocketId: string) =>
  webServices.SetData<ApiResponse<void>>({
    endpoint: `/api/pockets/${pocketId}`,
    method: 'DELETE',
  })

export const renamePocket = (pocketId: string, name: string) =>
  webServices.SetData<ApiResponse<{ id: string; name: string }>>({
    endpoint: `/api/pockets/${pocketId}`,
    method: 'PATCH',
    data: { name },
  })

export const getAllPocketExpenses = (userId: string) =>
  webServices.GetData<ApiResponse<AllPocketExpenses>>({ endpoint: `/api/pockets/expenses/${userId}` })

export const assignPocketExpense = (type: string, id: string, pocket_id: string | null) =>
  webServices.SetData<ApiResponse<{ id: string; pocket_id: string | null }>>({
    endpoint: `/api/pockets/expense/${type}/${id}`,
    method: 'PATCH',
    data: { pocket_id },
  })
