import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'
import type { Debt, OwedItem } from '../types/debts.types'

export interface OwedOriginTransaction {
  id: string
  name: string
  value: number
  date: string
}

export interface OwedPaymentTransaction {
  id: string
  transaction_id: string
  name: string
  value: number
  date: string
}

export interface OwedItemTransactionsResponse {
  origin: OwedOriginTransaction | null
  payments: OwedPaymentTransaction[]
  total_paid: number
  pending_balance: number
}

export interface AllDebtsResponse {
  debts: Debt[]
  owedItems: OwedItem[]
}

export interface CreateDebtPayload {
  name: string
  creditor_name: string
  category: string
  original_value: number
  current_value: number
  monthly_payment: number
  interest_rate: number
  payment_frequency: string
  start_date?: string
  end_date?: string
  due_date?: number
  start_month?: string | null
  linked_transaction_id?: string | null
  initial_balance?: number | null
}

export interface UpdateDebtPayload extends Partial<CreateDebtPayload> {
  is_archived?: boolean
  initial_balance?: number | null
}

export interface PlatformUser {
  id: string
  full_name: string
  email: string
}

export interface CreateOwedPayload {
  name: string
  amount: number
  direction?: 'lent' | 'borrowed'
  loan_date?: string
  last_payment_date?: string
  expected_payment_date?: string
  notes?: string
  linked_user_id?: string | null
}

export interface UpdateOwedPayload extends Partial<CreateOwedPayload> {
  status?: string
  is_archived?: boolean
}

export const fetchAllDebts = () =>
  webServices.GetData<ApiResponse<AllDebtsResponse>>({ endpoint: '/api/debts' })

export const createDebt = (data: CreateDebtPayload) =>
  webServices.SetData<ApiResponse<Debt>>({ endpoint: '/api/debts', method: 'POST', data })

export const updateDebt = (id: string, data: UpdateDebtPayload) =>
  webServices.SetData<ApiResponse<Debt>>({ endpoint: `/api/debts/${id}`, method: 'PATCH', data })

export const deleteDebt = (id: string) =>
  webServices.SetData<ApiResponse<null>>({ endpoint: `/api/debts/${id}`, method: 'DELETE' })

export const createOwedItem = (data: CreateOwedPayload) =>
  webServices.SetData<ApiResponse<OwedItem>>({ endpoint: '/api/debts/owed', method: 'POST', data })

export const updateOwedItem = (id: string, data: UpdateOwedPayload) =>
  webServices.SetData<ApiResponse<OwedItem>>({ endpoint: `/api/debts/owed/${id}`, method: 'PATCH', data })

export const markOwedItemPaid = (id: string) =>
  webServices.SetData<ApiResponse<OwedItem>>({ endpoint: `/api/debts/owed/${id}/paid`, method: 'PATCH' })

export const deleteOwedItem = (id: string) =>
  webServices.SetData<ApiResponse<null>>({ endpoint: `/api/debts/owed/${id}`, method: 'DELETE' })

export const fetchArchivedOwedItems = () =>
  webServices.GetData<ApiResponse<OwedItem[]>>({ endpoint: '/api/debts/owed/archived' })

export const fetchArchivedDebts = () =>
  webServices.GetData<ApiResponse<Debt[]>>({ endpoint: '/api/debts/archived' })

export const fetchPlatformUsers = () =>
  webServices.GetData<ApiResponse<PlatformUser[]>>({ endpoint: '/api/users/list' })

export const batchArchiveResolvedOwed = () =>
  webServices.SetData<ApiResponse<{ count: number }>>({ endpoint: '/api/debts/owed/batch-archive', method: 'POST' })

export const linkTransactionToOwedItem = (owedItemId: string, transactionId: string) =>
  webServices.SetData<ApiResponse<null>>({ endpoint: `/api/debts/owed/${owedItemId}/transactions`, method: 'POST', data: { transaction_id: transactionId } })

export const unlinkTransactionFromOwedItem = (owedItemId: string, transactionId: string) =>
  webServices.SetData<ApiResponse<null>>({ endpoint: `/api/debts/owed/${owedItemId}/transactions/${transactionId}`, method: 'DELETE' })

export const fetchOwedItemTransactions = (owedItemId: string) =>
  webServices.GetData<ApiResponse<OwedItemTransactionsResponse>>({ endpoint: `/api/debts/owed/${owedItemId}/transactions` })

export const updateDebtBalanceAdjustment = (id: string, balance_adjustment: number) =>
  webServices.SetData<ApiResponse<Debt>>({ endpoint: `/api/debts/${id}/balance-adjustment`, method: 'PATCH', data: { balance_adjustment } })
