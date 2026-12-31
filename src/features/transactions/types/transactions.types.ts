export type TransactionType = 'income' | 'expense'

export type TransactionPeriod =
    | `month:${string}`
    | 'this_year'
    | 'all_time'

export function generatePeriodOptions(): { value: TransactionPeriod; label: string }[] {
    const options: { value: TransactionPeriod; label: string }[] = []
    const now = new Date()
    for (let i = 0; i < 13; i++) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
        const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        const raw = d.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })
        options.push({ value: `month:${ym}`, label: raw.charAt(0).toUpperCase() + raw.slice(1) })
    }
    options.push({ value: 'this_year', label: 'Este año' })
    options.push({ value: 'all_time',  label: 'Todos' })
    return options
}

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
    tc_payments_skipped?: number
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
    event_id: string | null
    event_name: string | null
    linked_cobro_name: string | null
    charge_type: 'payment' | 'charge'
}
