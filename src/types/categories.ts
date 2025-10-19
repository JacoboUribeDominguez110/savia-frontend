import { Home, Car, Coffee, Zap } from 'lucide-react'

export type AllowedColor = 'blue' | 'purple' | 'orange' | 'emerald';

export interface ExpenseCategory {
  name: string
  type: string
  total: number
}

export interface Category {
  id: number
  name: string
  color: string
  expenses: ExpenseCategory[]
  recurringCount: number
  scheduledCount: number
  variableCount: number
}

export interface CategorySummary {
  id: number
  name: string
  color: AllowedColor
  monthlyTotal: number
  biweeklyTotal: number
  recurringCount: number
  scheduledCount: number
  variableCount: number
  expenses: ExpenseCategory[]
}

export const CATEGORY_VIEW_TYPES = {
  MONTHLY: 'monthly',
  BIWEEKLY: 'biweekly'
} as const

export type ViewType = typeof CATEGORY_VIEW_TYPES[keyof typeof CATEGORY_VIEW_TYPES]

export const CATEGORY_ICONS = {
  blue: Home,
  emerald: Car,
  orange: Coffee,
  purple: Zap
} as const

export const CATEGORY_COLORS = {
  blue: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    accent: 'border-l-blue-500',
    text: 'text-blue-700',
    icon: 'bg-blue-100 text-blue-600',
    light: 'bg-blue-25',
    progress: 'bg-blue-200'
  },
  purple: {
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    accent: 'border-l-purple-500',
    text: 'text-purple-700',
    icon: 'bg-purple-100 text-purple-600',
    light: 'bg-purple-25',
    progress: 'bg-purple-200'
  },
  orange: {
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    accent: 'border-l-orange-500',
    text: 'text-orange-700',
    icon: 'bg-orange-100 text-orange-600',
    light: 'bg-orange-25',
    progress: 'bg-orange-200'
  },
  emerald: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    accent: 'border-l-emerald-500',
    text: 'text-emerald-700',
    icon: 'bg-emerald-100 text-emerald-600',
    light: 'bg-emerald-25',
    progress: 'bg-emerald-200'
  }
} as const

export const EXPENSE_TYPES = {
  RECURRING: 'recurring',
  SCHEDULED: 'programado',
  VARIABLE: 'variable'
} as const