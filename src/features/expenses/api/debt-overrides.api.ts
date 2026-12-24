import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'

export interface DebtOverride {
  id: number
  debt_id: string
  user_id: string
  month_year: string
  amount: number
  balance_snapshot: number | null
  created_at: string
  updated_at: string
}

export const fetchDebtOverrides = (monthYear: string) =>
  webServices.GetData<ApiResponse<DebtOverride[]>>({
    endpoint: `/api/debts/overrides?month_year=${monthYear}`,
  })

export const upsertDebtOverride = (debtId: string, monthYear: string, amount: number, balanceSnapshot?: number | null) =>
  webServices.SetData<ApiResponse<DebtOverride>>({
    endpoint: `/api/debts/overrides/${debtId}`,
    method: 'PUT',
    data: { month_year: monthYear, amount, ...(balanceSnapshot !== undefined ? { balance_snapshot: balanceSnapshot } : {}) },
  })

export const deleteDebtOverride = (debtId: string, monthYear: string) =>
  webServices.SetData<ApiResponse<null>>({
    endpoint: `/api/debts/overrides/${debtId}/${monthYear}`,
    method: 'DELETE',
  })
