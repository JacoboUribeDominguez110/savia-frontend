export type FamilyRole = 'admin' | 'member'
export type MemberRole = 'owner' | 'admin' | 'member'
export type InvitationStatus = 'pending' | 'accepted' | 'rejected'

export interface FamilyMember {
    id: string
    name: string
    avatar_url: string | null
    role: MemberRole
    last_seen?: string
}

export interface Family {
    id: string
    name: string
    description: string | null
    photo_url: string | null
    created_at: string
    role: FamilyRole
    member_count: number
    monthly_income: number
    monthly_expenses: number
    pending_invitations: number
    members: FamilyMember[]
}

export interface FamilyInvitation {
    id: string
    family_name: string
    invited_by: string
    invited_at: string
}

export interface SentInvitation {
    email: string
    status: InvitationStatus
    sent_at: string
    responded_at: string | null
}

export interface RecentActivity {
    id: string
    member_name: string
    action: string
    amount: number | null
    date: string
}

export interface FamilyFinancials {
    income: number
    expenses: number
    goals_count: number
    goals_progress: number
    debts_total: number
    budget_used: number
    budget_total: number
    recent_activity: RecentActivity[]
}
