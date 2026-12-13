export type TransactionType = 'income' | 'expense'

export type TransactionPeriod =
    | 'today'
    | 'last_7_days'
    | 'last_15_days'
    | 'last_30_days'
    | 'this_month'
    | 'last_month'
    | 'this_year'
    | 'all_time'

export const PERIOD_OPTIONS: { value: TransactionPeriod; label: string }[] = [
    { value: 'today',        label: 'Hoy' },
    { value: 'last_7_days',  label: 'Últimos 7 días' },
    { value: 'last_15_days', label: 'Últimos 15 días' },
    { value: 'last_30_days', label: 'Últimos 30 días' },
    { value: 'this_month',   label: 'Mes actual' },
    { value: 'last_month',   label: 'Mes anterior' },
    { value: 'this_year',    label: 'Este año' },
    { value: 'all_time',     label: 'Todos' },
]

export interface MerchantTransaction {
    id: string
    value: number
    date: string
}

export interface MerchantGroup {
    merchant_name: string
    count: number
    transaction_ids: string[]
    transactions: MerchantTransaction[]
}

export interface AnonymousTransfer {
    id: string
    name: string
    value: number
    date: string
}

export interface BulkImportResult {
    inserted: number
    skipped: number
    categorized: number
    uncategorized_groups: MerchantGroup[]
    anonymous_transfers: AnonymousTransfer[]
}

export interface Transaction {
    id: string
    type: TransactionType
    name: string
    display_name: string | null
    value: number
    total_reimbursed: number
    date: string
    budget_id: number | null
    debt_id: string | null
    goal_id: string | null
    owed_item_id: string | null
    owed_person_name: string | null
    payment_source: string | null
    budget_name: string | null
    category_id: number | null
    category_name: string | null
    category_color: string | null
    notes: string | null
    real_date: string | null
    created_at: string
}
