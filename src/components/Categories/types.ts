import type { ViewType } from '../../types/recurring-expenses'

export interface ExpenseItem {
  id: number
  name: string
  amount: number
  dueDate: number
  isRecurring: boolean
}

export interface CategorySummary {
  id: number
  name: string
  color: 'blue' | 'purple' | 'orange' | 'emerald'
  monthlyTotal: number
  biweeklyTotal: number
  expenses: ExpenseItem[]
}

export interface CategoryCardProps {
  category: CategorySummary
  viewType: ViewType
}

export interface ViewToggleProps {
  viewType: ViewType
  onViewChange: (view: ViewType) => void
}

export { ViewType }