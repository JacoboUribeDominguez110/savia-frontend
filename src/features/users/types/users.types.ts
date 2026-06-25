export interface FinancialSummary {
    income: number
    expenses: number
    available: number
    savings_rate: number
}

export interface UserProfile {
    id: string
    email: string
    full_name: string
    profile_picture_url: string | null
    financial_summary: FinancialSummary
}
