export type DebtCategory = 'vivienda' | 'vehiculo' | 'educacion' | 'tarjeta' | 'personal' | 'otro'
export type PaymentFrequency = 'monthly' | 'biweekly' | 'weekly' | 'annual'
export type OwedStatus = 'pending' | 'paid'

export interface Debt {
    id: string
    name: string
    creditor_name: string
    original_value: number
    current_value: number
    monthly_payment: number
    interest_rate: number
    payment_frequency: PaymentFrequency
    start_date: string
    end_date: string
    due_date: number
    category: DebtCategory
}

export interface OwedItem {
    id: string
    name: string
    amount: number
    last_payment_date: string | null
    expected_payment_date: string | null
    notes: string
    status: OwedStatus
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
    | { open: true; type: 'owed'; mode: 'add' }
    | { open: true; type: 'owed'; mode: 'edit'; item: OwedItem }
