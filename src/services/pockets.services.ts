import webServices from '../utils/webservices'

import type { ApiResponse } from '../types/api'

export interface PocketExpenseItem {
  id: string
  name: string
  amount: number
  pocket_id: string | null
  pocket_name: string | null
  type: 'scheduled' | 'variable' | 'debt'
}

export interface AllPocketExpenses {
  scheduled: PocketExpenseItem[]
  variable: PocketExpenseItem[]
  debts: PocketExpenseItem[]
}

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
