import type { Family, FamilyInvitation, SentInvitation, FamilyFinancials } from '../types/families.types'

export const MOCK_FAMILIES: Family[] = [
    {
        id: '5f8af1cc-3833-4f78-bf97-e6930a772dff',
        name: 'Familia García',
        description: 'Grupo familiar principal para gestión de gastos del hogar.',
        photo_url: null,
        created_at: '2024-03-15',
        role: 'admin',
        member_count: 4,
        monthly_income: 8500000,
        monthly_expenses: 5200000,
        pending_invitations: 2,
        members: [
            { id: '1', name: 'Juan García', avatar_url: null, role: 'owner', last_seen: '2026-06-25' },
            { id: '2', name: 'María García', avatar_url: null, role: 'member', last_seen: '2026-06-24' },
            { id: '3', name: 'Pedro García', avatar_url: null, role: 'member', last_seen: '2026-06-20' },
            { id: '4', name: 'Ana García', avatar_url: null, role: 'member', last_seen: '2026-06-18' },
        ],
    },
    {
        id: '2',
        name: 'Apartamento Centro',
        description: null,
        photo_url: null,
        created_at: '2025-01-10',
        role: 'member',
        member_count: 3,
        monthly_income: 4200000,
        monthly_expenses: 3100000,
        pending_invitations: 0,
        members: [
            { id: '5', name: 'Carlos López', avatar_url: null, role: 'owner', last_seen: '2026-06-25' },
            { id: '6', name: 'Laura Martínez', avatar_url: null, role: 'member', last_seen: '2026-06-23' },
            { id: '1', name: 'Juan García', avatar_url: null, role: 'member', last_seen: '2026-06-25' },
        ],
    },
]

export const MOCK_INVITATIONS: FamilyInvitation[] = [
    { id: 'inv-1', family_name: 'Familia Rodríguez', invited_by: 'Sofia Rodríguez', invited_at: '2026-06-23' },
    { id: 'inv-2', family_name: 'Viaje Europa 2026', invited_by: 'Camilo Torres', invited_at: '2026-06-24' },
]

export const MOCK_SENT_INVITATIONS: SentInvitation[] = [
    { email: 'luis.garcia@email.com', status: 'pending', sent_at: '2026-06-24', responded_at: null },
    { email: 'claudia.r@email.com', status: 'accepted', sent_at: '2026-06-20', responded_at: null },
    { email: 'martin.v@email.com', status: 'rejected', sent_at: '2026-06-15', responded_at: null },
]

export const MOCK_FINANCIALS: FamilyFinancials = {
    income: 8500000,
    expenses: 5200000,
    goals_count: 3,
    goals_progress: 62,
    debts_total: 1800000,
    budget_used: 5200000,
    budget_total: 7000000,
    recent_activity: [
        { id: 'a1', member_name: 'María García', action: 'Registró un gasto', amount: 85000, date: '2026-06-25' },
        { id: 'a2', member_name: 'Juan García', action: 'Agregó ingreso', amount: 3500000, date: '2026-06-24' },
        { id: 'a3', member_name: 'Pedro García', action: 'Registró un gasto', amount: 42000, date: '2026-06-23' },
        { id: 'a4', member_name: 'Ana García', action: 'Completó un objetivo', amount: null, date: '2026-06-22' },
        { id: 'a5', member_name: 'María García', action: 'Registró un gasto', amount: 210000, date: '2026-06-21' },
    ],
}
