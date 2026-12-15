export interface EventTransaction {
  id: string
  name: string
  display_name: string | null
  value: number
  date: string
  type: string
  budget_name: string | null
  category_name: string | null
  total_reimbursed: number
}

export interface EventWithTransactions {
  id: string
  user_id: string
  name: string
  date: string
  notes: string | null
  created_at: string
  total: number
  transaction_count: number
  transactions: EventTransaction[]
}

export interface CreateEventPayload {
  user_id: string
  name: string
  date: string
  notes?: string
  transaction_ids: string[]
}

export interface UpdateEventPayload {
  name?: string
  date?: string
  notes?: string
}
