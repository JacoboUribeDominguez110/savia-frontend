export type TransactionType = 'income' | 'expense'

export interface Transaction {
    id: string
    type: TransactionType
    name: string
    value: number
    date: string
    category_id: number | null
    category_name: string | null
    category_color: string | null
    notes: string | null
    created_at: string
}
