import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'

export interface DebtHistoryItem {
  debt_id: string
  month_year: string
  name: string
  creditor_name: string
  category: string | null
  monthly_payment: number
  paid_this_month: number
}

export const fetchDebtHistory = (monthYear: string) =>
  webServices.GetData<ApiResponse<DebtHistoryItem[]>>({
    endpoint: `/api/debts/history?month_year=${monthYear}`,
  })
