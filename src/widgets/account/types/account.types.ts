import type { LucideIcon } from 'lucide-react'

export interface AccountDrawerProps {
    isOpen: boolean
    onClose: () => void
}

export interface MenuItemConfig {
    icon: LucideIcon
    label: string
    description: string
    badge?: number
    route: string | null
}

export interface MenuItem extends MenuItemConfig {
    onClick: () => void
}
