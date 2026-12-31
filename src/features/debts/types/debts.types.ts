export type DebtCategory = 'vivienda' | 'vehiculo' | 'educacion' | 'tarjeta' | 'personal' | 'otro'
export type PaymentFrequency = 'monthly' | 'biweekly' | 'weekly' | 'annual'
export type OwedStatus = 'pending' | 'paid'

export interface DebtTransaction {
    id: string
    name: string
    value: number
    date: string
    charge_type: 'payment' | 'charge'
}

export interface Debt {
    id: string
    name: string
    creditor_name: string
    original_value: number
    current_value: number
    paid_amount?: number
    monthly_payment: number
    interest_rate: number
    payment_frequency: PaymentFrequency
    start_date: string | null
    end_date: string | null
    due_date: number | null
    start_month?: string | null
    category: DebtCategory
    is_archived?: boolean
    initial_balance?: number | null
    balance_adjustment?: number
    calculated_balance?: number | null
    linked_transactions?: DebtTransaction[]
    linked_transaction_id?: string | null
    created_at?: string
    updated_at?: string
}

export interface OwedItem {
    id: string
    name: string
    amount: number
    direction?: 'lent' | 'borrowed'
    transaction_id?: string | null
    loan_date?: string | null
    last_payment_date: string | null
    expected_payment_date: string | null
    notes: string | null
    linked_user_id?: string | null
    linked_user_name?: string | null
    linked_transaction_ids?: string[]
    status: OwedStatus
    is_archived?: boolean
    created_at?: string
    updated_at?: string
}

export interface LoanEstimate {
    monthlyPayment: number
    totalPayment: number
    totalInterest: number
    endDate: string
}

export type DrawerMode =
    | { open: false }
    | { open: true; type: 'debt'; mode: 'add' }
    | { open: true; type: 'debt'; mode: 'edit'; debt: Debt }
    | { open: true; type: 'owed'; mode: 'add'; defaultDirection?: 'lent' | 'borrowed' }
    | { open: true; type: 'owed'; mode: 'edit'; item: OwedItem }
