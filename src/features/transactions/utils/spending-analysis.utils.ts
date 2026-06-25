import type { BudgetGridItem } from '../types/spending-analysis.types'

export const fmt = (n: number) => `$${n.toLocaleString('es-CO')}`

const COLOR_MAP: Record<string, string> = {
    info:           '#3b82f6',
    warning:        '#f59e0b',
    error:          '#ef4444',
    success:        '#10b981',
    'primary-50':   '#f0fdf4',
    'primary-100':  '#dcfce7',
    'primary-200':  '#bbf7d0',
    'primary-300':  '#86efac',
    'primary-400':  '#4ade80',
    'primary-500':  '#22c55e',
    'primary-600':  '#16a34a',
    'primary-700':  '#15803d',
    'primary-800':  '#166534',
    'primary-900':  '#14532d',
    'accent-50':    '#fef7ff',
    'accent-100':   '#fceffe',
    'accent-200':   '#f8daff',
    'accent-300':   '#f3b5ff',
    'accent-400':   '#ec7dff',
    'accent-500':   '#d946ef',
    'accent-600':   '#c026d3',
    'accent-700':   '#a21caf',
    'accent-800':   '#86198f',
    'accent-900':   '#701a75',
    'secondary-50':  '#f8fafc',
    'secondary-100': '#f1f5f9',
    'secondary-200': '#e2e8f0',
    'secondary-300': '#cbd5e1',
    'secondary-400': '#94a3b8',
    'secondary-500': '#64748b',
    'secondary-600': '#475569',
    'secondary-700': '#334155',
    'secondary-800': '#1e293b',
    'secondary-900': '#0f172a',
}

const FALLBACK_COLORS = ['#3b82f6', '#d946ef', '#22c55e', '#f59e0b', '#ef4444', '#10b981']

export const resolveColor = (raw: string | null | undefined, index = 0): string => {
    if (!raw) return FALLBACK_COLORS[index % FALLBACK_COLORS.length]
    if (raw.startsWith('#') || raw.startsWith('rgb')) return raw
    return COLOR_MAP[raw] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length]
}

export const statusConfig = (item: BudgetGridItem) => {
    const p = item.percentage_used
    const overAmount = item.over_budget_amount ?? (item.spent - item.budget_total)

    if (p > 100) return {
        text: `+${fmt(overAmount)}`,
        badge: 'text-red-600 bg-red-50 border-red-200',
        bar: 'bg-red-500',
    }
    if (p >= 75) return {
        text: `${Math.round(p)}%`,
        badge: 'text-yellow-700 bg-yellow-50 border-yellow-200',
        bar: 'bg-yellow-400',
    }
    return {
        text: `${Math.round(p)}%`,
        badge: 'text-primary-700 bg-primary-50 border-primary-200',
        bar: 'bg-primary-500',
    }
}
