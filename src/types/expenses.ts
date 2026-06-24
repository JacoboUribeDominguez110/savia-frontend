export interface ScheduledExpense {
  id: number
  user_id?: string
  category_id?: number | string
  name: string
  amount: string
  due_day: 1 | 15 // Day of month: 1st or 15th
  expense_type_id: number
  expense_type_name: string
  is_active: boolean
  created_at: string
  updated_at: string
  category_color: string
  percentage: number
}

export interface VariableExpense {
  id: number
  name: string
  unit_value: string
  quantity: number
  total: string
  expense_date: string
  description: string
  created_at: string
  expense_type_name: string
  expense_type: string
  personas: string
  participants: any[]
  category_color: string
  category_id?: number | null
  category_name?: string | null
}

export type ExpenseFormData = Omit<ScheduledExpense, 'id'> | Omit<VariableExpense, 'id' | 'quantity' | 'total'>

export interface CategoryExpenseItem {
  name: string
  type: 'scheduled' | 'variable'
  value: number
}

export interface CategoryExpensesGroup {
  id: number
  name: string
  color: string
  total: number
  percentage: number
  expenses: CategoryExpenseItem[]
}