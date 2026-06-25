import { Home, Car, Coffee, Zap, ShoppingBag, HeartPulse, type LucideIcon } from 'lucide-react'

import type { CategoryExpensesGroup, CategoryExpenseItem } from '../../../types/expenses'

export interface CategoryDisplayItem {
    id: number
    name: string
    total: number
    percentage: number
    expenses: CategoryExpenseItem[]
    icon: LucideIcon
    color: string
    bgColor: string
    barColor: string
}

const KNOWN_COLORS: Record<string, { color: string; bgColor: string; barColor: string; icon: LucideIcon }> = {
    blue:    { color: 'text-blue-600',    bgColor: 'bg-blue-50',    barColor: 'bg-blue-500',    icon: Home },
    purple:  { color: 'text-purple-600',  bgColor: 'bg-purple-50',  barColor: 'bg-purple-500',  icon: Zap },
    orange:  { color: 'text-orange-600',  bgColor: 'bg-orange-50',  barColor: 'bg-orange-500',  icon: Coffee },
    emerald: { color: 'text-emerald-600', bgColor: 'bg-emerald-50', barColor: 'bg-emerald-500', icon: Car },
    pink:    { color: 'text-pink-600',    bgColor: 'bg-pink-50',    barColor: 'bg-pink-500',    icon: ShoppingBag },
    red:     { color: 'text-red-600',     bgColor: 'bg-red-50',     barColor: 'bg-red-500',     icon: HeartPulse },
}

const FALLBACK_ICONS: LucideIcon[] = [Home, Car, Coffee, Zap, ShoppingBag, HeartPulse]
const DEFAULT_STYLE = KNOWN_COLORS.blue

const isValidExpenseItem = (item: unknown): item is CategoryExpenseItem => {
    if (!item || typeof item !== 'object') return false
    const e = item as Record<string, unknown>
    return (
        typeof e.name === 'string' && e.name.trim() !== '' &&
        (e.type === 'scheduled' || e.type === 'variable') &&
        typeof e.value === 'number'
    )
}

const isValidGroup = (item: unknown): item is CategoryExpensesGroup => {
    if (!item || typeof item !== 'object') return false
    const g = item as Record<string, unknown>
    return (
        typeof g.id === 'number' &&
        typeof g.name === 'string' && g.name.trim() !== '' &&
        typeof g.total === 'number' &&
        typeof g.percentage === 'number' &&
        Array.isArray(g.expenses)
    )
}

export const adaptCategoryExpenses = (raw: unknown): CategoryDisplayItem[] => {
    if (!Array.isArray(raw)) return []

    return raw
        .filter(isValidGroup)
        .map((group, index) => {
            const style = KNOWN_COLORS[group.color] ?? {
                ...DEFAULT_STYLE,
                icon: FALLBACK_ICONS[index % FALLBACK_ICONS.length],
            }

            return {
                id: group.id,
                name: group.name,
                total: group.total,
                percentage: group.percentage,
                expenses: group.expenses.filter(isValidExpenseItem),
                icon: style.icon,
                color: style.color,
                bgColor: style.bgColor,
                barColor: style.barColor,
            }
        })
}
