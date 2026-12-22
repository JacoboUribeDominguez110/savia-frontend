export type DraftItemStatus = 'draft' | 'matched' | 'ignored'

export interface OutingItem {
    id: string
    outing_id: string | null
    user_id: string
    name: string
    date: string
    estimated_value: number | null
    actual_value: number | null
    budget_id: number | null
    transaction_id: string | null
    budget_name: string | null
    status: DraftItemStatus
    notes: string | null
}

export interface Outing {
    id: string
    user_id: string
    name: string
    date: string
    status: 'open' | 'closed'
    notes: string | null
    created_at: string
    items: OutingItem[]
}

export interface DraftItem {
    id: string
    user_id: string
    name: string
    date: string
    value: number | null
    status: DraftItemStatus
    notes: string | null
    created_at: string
}

export interface CreateOutingPayload {
    user_id: string
    name: string
    date?: string
    notes?: string | null
}

export interface UpdateOutingPayload {
    name?: string
    date?: string
    notes?: string | null
    status?: 'open' | 'closed'
}

export interface CreateOutingItemPayload {
    name: string
    estimated_value?: number | null
    actual_value?: number | null
    budget_id?: number | null
    transaction_id?: string | null
}

export interface UpdateOutingItemPayload {
    name?: string
    estimated_value?: number | null
    actual_value?: number | null
    budget_id?: number | null
    transaction_id?: string | null
    status?: DraftItemStatus
}

export interface CreateDraftItemPayload {
    name: string
    value?: number | null
    date?: string
    notes?: string | null
}

export interface UpdateDraftItemPayload {
    name?: string
    value?: number | null
    date?: string
    notes?: string | null
}
