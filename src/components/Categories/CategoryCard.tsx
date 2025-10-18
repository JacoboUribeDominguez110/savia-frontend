import { useState } from 'react'
import { ChevronDown, ChevronUp, Home, Car, Coffee, Zap, Repeat, DollarSign } from 'lucide-react'

import type { CategoryCardProps, ExpenseItem } from './types'

// Category icons mapping (reusing PaymentCard pattern)
const CATEGORY_ICONS = {
  blue: Home,
  emerald: Car, 
  orange: Coffee,
  purple: Zap
} as const

// Color schemes matching PaymentCard component
const CATEGORY_COLORS = {
  blue: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    accent: 'border-l-blue-500',
    text: 'text-blue-700',
    icon: 'bg-blue-100 text-blue-600',
    light: 'bg-blue-25'
  },
  purple: {
    bg: 'bg-purple-50', 
    border: 'border-purple-200',
    accent: 'border-l-purple-500',
    text: 'text-purple-700',
    icon: 'bg-purple-100 text-purple-600',
    light: 'bg-purple-25'
  },
  orange: {
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    accent: 'border-l-orange-500', 
    text: 'text-orange-700',
    icon: 'bg-orange-100 text-orange-600',
    light: 'bg-orange-25'
  },
  emerald: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    accent: 'border-l-emerald-500',
    text: 'text-emerald-700', 
    icon: 'bg-emerald-100 text-emerald-600',
    light: 'bg-emerald-25'
  }
} as const

const CategoryCard = ({ category, viewType }: CategoryCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false)
  
  const colors = CATEGORY_COLORS[category.color]
  const IconComponent = CATEGORY_ICONS[category.color]
  const totalAmount = viewType === 'monthly' ? category.monthlyTotal : category.biweeklyTotal
  
  const recurringExpenses = category.expenses.filter(expense => expense.isRecurring)
  const variableExpenses = category.expenses.filter(expense => !expense.isRecurring)
  
  const getExpenseAmount = (expense: ExpenseItem): number => {
    return viewType === 'biweekly' ? expense.amount / 2 : expense.amount
  }

  const ExpensesList = ({ expenses, title }: { expenses: ExpenseItem[], title: string }) => (
    <div className="mb-4">
      <h5 className="text-sm font-medium text-secondary-700 mb-2">{title}</h5>
      <div className="space-y-2">
        {expenses.map((expense) => (
          <div key={expense.id} className="flex items-center justify-between p-2 bg-white rounded-lg border border-secondary-100">
            <div className="flex items-center space-x-2">
              <div className={`p-1.5 rounded ${expense.isRecurring ? 'bg-primary-100 text-primary-600' : 'bg-secondary-100 text-secondary-600'}`}>
                {expense.isRecurring ? <Repeat size={12} /> : <DollarSign size={12} />}
              </div>
              <div>
                <p className="text-sm font-medium text-secondary-900">{expense.name}</p>
                <p className="text-xs text-secondary-500">
                  {expense.isRecurring ? 'Recurrente' : `Vence el ${expense.dueDate}`}
                </p>
              </div>
            </div>
            <p className="text-sm font-semibold text-secondary-900">
              ${getExpenseAmount(expense).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className={`bg-white rounded-lg border-l-4 shadow-sm hover:shadow-md transition-shadow duration-200 ${colors.accent} ${colors.border} border-t border-r border-b`}>
      <div className={`${colors.bg} p-4 rounded-t-lg`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-3 rounded-lg ${colors.icon}`}>
              <IconComponent size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-secondary-900">{category.name}</h3>
              <p className={`text-sm font-medium ${colors.text}`}>
                {category.expenses.length} gasto{category.expenses.length > 1 ? 's' : ''} registrado{category.expenses.length > 1 ? 's' : ''}
              </p>
            </div>
          </div>
          
          <div className="text-right">
            <p className="text-2xl font-bold text-secondary-900">
              ${totalAmount.toLocaleString()}
            </p>
            <p className="text-sm text-secondary-600">
              {viewType === 'monthly' ? 'por mes' : 'por quincena'}
            </p>
          </div>
        </div>
      </div>

      <div className="p-4">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center p-3 bg-secondary-50 rounded-lg">
            <p className="text-sm text-secondary-600">Recurrentes</p>
            <p className="text-xl font-bold text-primary-600">{recurringExpenses.length}</p>
          </div>
          <div className="text-center p-3 bg-secondary-50 rounded-lg">
            <p className="text-sm text-secondary-600">Variables</p>
            <p className="text-xl font-bold text-accent-600">{variableExpenses.length}</p>
          </div>
        </div>

        {/* Expense Breakdown Toggle */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-between p-3 bg-secondary-50 hover:bg-secondary-100 rounded-lg transition-colors duration-200"
        >
          <span className="font-medium text-secondary-800">Detalles de Gastos</span>
          {isExpanded ? (
            <ChevronUp className="text-secondary-600" size={20} />
          ) : (
            <ChevronDown className="text-secondary-600" size={20} />
          )}
        </button>

        {/* Expandable Expense Details */}
        {isExpanded && (
          <div className="mt-4 space-y-4">
            {recurringExpenses.length > 0 && (
              <ExpensesList expenses={recurringExpenses} title="Gastos Recurrentes" />
            )}
            {variableExpenses.length > 0 && (
              <ExpensesList expenses={variableExpenses} title="Gastos Variables" />
            )}
          </div>
        )}

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-sm text-secondary-600 mb-2">
            <span>Distribución del gasto total</span>
            <span>{((totalAmount / (viewType === 'monthly' ? 2550000 : 1275000)) * 100).toFixed(1)}%</span>
          </div>
          <div className="w-full bg-secondary-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${colors.text.replace('text-', 'bg-')}`}
              style={{ width: `${Math.min(((totalAmount / (viewType === 'monthly' ? 2550000 : 1275000)) * 100), 100)}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CategoryCard