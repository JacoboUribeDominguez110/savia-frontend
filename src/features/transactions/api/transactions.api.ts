import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'
import type { Transaction, TransactionPeriod, BulkImportResult, MerchantGroup, AnonymousTransfer } from '../types/transactions.types'
import type { SpendingAnalysisResponse } from '../types/spending-analysis.types'

export const getTransactions = (userId: string, period?: TransactionPeriod) =>
    webServices.GetData<ApiResponse<Transaction[]>>({
        endpoint: `/api/transactions/${userId}`,
        params: period && period !== 'all_time' ? { period } : undefined,
    })

export interface UpdateTransactionPayload {
    name?: string
    value?: number
    date?: string
    budget_id?: number | null
    debt_id?: string | null
    goal_id?: string | null
    notes?: string | null
    display_name?: string | null
    is_pending_reimbursement?: boolean
    charge_type?: 'payment' | 'charge'
}

export const updateTransaction = (id: string, data: UpdateTransactionPayload) =>
    webServices.SetData<ApiResponse<Transaction>>({
        endpoint: `/api/transactions/${id}`,
        data,
        method: 'PATCH',
    })

export const setPendingReimbursement = (id: string, flag: boolean) =>
    webServices.SetData<ApiResponse<Transaction>>({
        endpoint: `/api/transactions/${id}`,
        data: { is_pending_reimbursement: flag },
        method: 'PATCH',
    })

export const deleteTransaction = (id: string) =>
    webServices.SetData({
        endpoint: `/api/transactions/${id}`,
        method: 'DELETE',
    })

export const fetchSpendingAnalysis = (userId: string, period?: TransactionPeriod) =>
    webServices.GetData<ApiResponse<SpendingAnalysisResponse>>({
        endpoint: `/api/transactions/spending-analysis/${userId}`,
        params: period && period !== 'all_time' ? { period } : undefined,
    })

export interface ColumnDetectionResult {
    headers: string[]
    fingerprint: string
    mapping: { date_col: number | null; name_col: number | null; value_col: number | null }
    is_known: boolean
    is_tc_format: boolean
}

export const detectImportColumns = (userId: string, file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return webServices.SetData<ApiResponse<ColumnDetectionResult>>({
        endpoint: `/api/transactions/detect-columns/${userId}`,
        data: formData,
    })
}

export const bulkImportTransactions = (userId: string, file: File, columnMapping?: { date_col: number; name_col: number; value_col: number }, paymentSource?: string, tcDebtId?: string) => {
    const formData = new FormData()
    formData.append('file', file)
    if (columnMapping) {
        formData.append('column_mapping', JSON.stringify(columnMapping))
    }
    if (paymentSource) {
        formData.append('payment_source', paymentSource)
    }
    if (tcDebtId) {
        formData.append('tc_debt_id', tcDebtId)
    }
    return webServices.SetData<ApiResponse<BulkImportResult>>({
        endpoint: `/api/transactions/bulk-import/${userId}`,
        data: formData,
    })
}

export const fetchUnlinkedTC = (userId: string) =>
    webServices.GetData<ApiResponse<{ id: string; name: string; value: number; date: string; display_name: string | null }[]>>({
        endpoint: `/api/transactions/unlinked-tc/${userId}`,
    })

export const batchLinkDebt = (userId: string, transactionIds: string[], debtId: string, chargeType: 'payment' | 'charge') =>
    webServices.SetData<ApiResponse<{ count: number }>>({
        endpoint: `/api/transactions/batch-link-debt/${userId}`,
        method: 'PATCH',
        data: { transaction_ids: transactionIds, debt_id: debtId, charge_type: chargeType },
    })

export interface BulkCategorizeAssignment {
    transaction_ids: string[]
    budget_id: number | null
    debt_id: string | null
    goal_id: string | null
    keyword: string
    save_rule: boolean
}

export const getUncategorizedGroups = (userId: string) =>
    webServices.GetData<ApiResponse<MerchantGroup[]>>({
        endpoint: `/api/transactions/uncategorized/${userId}`,
    })

export const bulkCategorizeTransactions = (userId: string, assignments: BulkCategorizeAssignment[]) =>
    webServices.SetData<ApiResponse<null>>({
        endpoint: `/api/transactions/bulk-categorize/${userId}`,
        data: { assignments },
    })

export interface ImportHint {
    last_date: string | null
    last_date_count: number
    days_since: number | null
    last_imported_at: string | null
}

export const getImportHint = (userId: string) =>
    webServices.GetData<ApiResponse<ImportHint>>({
        endpoint: `/api/transactions/import-hint/${userId}`,
    })

export const getTransactionsByDate = (userId: string, date: string) =>
    webServices.GetData<ApiResponse<Transaction[]>>({
        endpoint: `/api/transactions/${userId}`,
        params: { date },
    })

export interface SplitPart {
    name: string
    value: number
    budget_id: number | null
    debt_id?: string | null
    goal_id?: string | null
}

export const getAnonymousTransfers = (userId: string) =>
    webServices.GetData<ApiResponse<AnonymousTransfer[]>>({
        endpoint: `/api/transactions/anonymous/${userId}`,
    })

export const splitTransaction = (id: string, parts: SplitPart[]) =>
    webServices.SetData<ApiResponse<null>>({
        endpoint: `/api/transactions/${id}/split`,
        data: { parts },
    })

export interface MarkAsLoanPayload {
    name: string
    direction: 'lent' | 'borrowed'
}

export const markTransactionAsLoan = (id: string, data: MarkAsLoanPayload) =>
    webServices.SetData<ApiResponse<null>>({
        endpoint: `/api/transactions/${id}/mark-as-loan`,
        data,
    })

export const unmarkTransactionAsLoan = (id: string) =>
    webServices.SetData<ApiResponse<null>>({
        endpoint: `/api/transactions/${id}/unmark-loan`,
        method: 'DELETE',
    })

export const linkPaymentToOwedItem = (id: string, data: { owed_item_id: string; mark_paid?: boolean }) =>
    webServices.SetData<ApiResponse<null>>({
        endpoint: `/api/transactions/${id}/link-payment`,
        data,
    })

export interface ReimbursementItem {
    income_id: string
    name: string
    value: number
    date: string
}

export const getReimbursements = (expenseId: string) =>
    webServices.GetData<ApiResponse<ReimbursementItem[]>>({
        endpoint: `/api/transactions/${expenseId}/reimbursements`,
    })

export const getLinkableIncomes = (expenseId: string, userId: string) =>
    webServices.GetData<ApiResponse<ReimbursementItem[]>>({
        endpoint: `/api/transactions/${expenseId}/linkable-incomes`,
        params: { userId },
    })

export interface LinkableExpenseItem {
    id: string
    name: string
    display_name?: string | null
    value: number
    date: string
}

export const getLinkableExpenses = (incomeId: string) =>
    webServices.GetData<ApiResponse<LinkableExpenseItem[]>>({
        endpoint: `/api/transactions/${incomeId}/linkable-expenses`,
    })

export const linkReimbursement = (expenseId: string, incomeId: string, userId: string) =>
    webServices.SetData<ApiResponse<null>>({
        endpoint: `/api/transactions/${expenseId}/reimbursements`,
        data: { income_id: incomeId, user_id: userId },
    })

export const unlinkReimbursement = (expenseId: string, incomeId: string, userId: string) =>
    webServices.SetData<ApiResponse<null>>({
        endpoint: `/api/transactions/${expenseId}/reimbursements/${incomeId}`,
        method: 'DELETE',
        data: { user_id: userId },
    })

export interface LinkedExpenseItem {
    expense_id: string
    name: string
    display_name?: string | null
    value: number
    date: string
}

export const getLinkedExpenses = (incomeId: string) =>
    webServices.GetData<ApiResponse<LinkedExpenseItem[]>>({
        endpoint: `/api/transactions/${incomeId}/linked-expenses`,
    })

export interface LinkedExpenseRef {
    id: string
    name: string
    value: number
}

export interface IncomeSummaryItem {
    id: string
    name: string
    display_name: string | null
    value: number
    date: string
    is_reimbursement: boolean
    is_pending_reimbursement: boolean
    linked_expenses: LinkedExpenseRef[]
    linked_cobro_name: string | null
}

export interface IncomeSummaryResult {
    linked: IncomeSummaryItem[]
    available: IncomeSummaryItem[]
    unlinked: IncomeSummaryItem[]
}

export const fetchIncomeSummary = (userId: string, period?: string) =>
    webServices.GetData<ApiResponse<IncomeSummaryResult>>({
        endpoint: `/api/transactions/incomes/summary/${userId}`,
        params: period ? { period } : undefined,
    })
