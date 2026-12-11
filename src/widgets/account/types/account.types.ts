import type { LucideIcon } from 'lucide-react'

export interface DrawerUser {
    id: string
    email: string
    full_name: string
    profile_picture_url: string | null
}

export interface DrawerFinancialSummary {
    income: number
    expenses: number
    available: number
    savings_rate: number
}

export interface DrawerFamilyItem {
    id: string
    name: string
    description: string | null
    image_url: string | null
    role: 'owner' | 'admin' | 'member'
    total_members: number
}

export interface DrawerData {
    user: DrawerUser
    financial_summary: DrawerFinancialSummary
    families: DrawerFamilyItem[]
}

export interface AccountDrawerProps {
    isOpen: boolean
    onClose: () => void
}

export interface MenuItemConfig {
    icon: LucideIcon
    labelKey: string
    descriptionKey: string
    badge?: number
    route: string | null
}

export interface MenuItem extends MenuItemConfig {
    onClick: () => void
}
