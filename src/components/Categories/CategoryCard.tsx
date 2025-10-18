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
    <div className={`flex flex-col bg-white rounded-lg border-l-4 shadow-sm hover:shadow-md transition-shadow duration-200 ${colors.accent} ${colors.border} border-t border-r border-b`}>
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

      <div className="flex-1 flex flex-col p-4">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="inline-flex items-center gap-1 px-2 py-1 bg-primary-50 border border-primary-200 rounded-full">
              <Repeat size={12} className="text-primary-600" />
              <span className="text-xs font-medium text-primary-700">Recurrentes</span>
              <span className="text-xs font-bold text-primary-900">{recurringExpenses.length}</span>
            </div>
            <div className="inline-flex items-center gap-1 px-2 py-1 bg-accent-50 border border-accent-200 rounded-full">
              <DollarSign size={12} className="text-accent-600" />
              <span className="text-xs font-medium text-accent-700">Variables</span>
              <span className="text-xs font-bold text-accent-900">{variableExpenses.length}</span>
            </div>
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full flex items-center justify-between gap-2 p-3 bg-secondary-100 hover:bg-secondary-200 rounded-lg transition-all duration-200 cursor-pointer group"
          >
            <span className="font-medium text-secondary-700 group-hover:text-secondary-900">
              {isExpanded ? 'Ocultar' : 'Ver'} Detalles
            </span>
            {isExpanded ? (
              <ChevronUp className="text-secondary-600 group-hover:text-secondary-900" size={18} />
            ) : (
              <ChevronDown className="text-secondary-600 group-hover:text-secondary-900" size={18} />
            )}
          </button>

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
        </div>

        <div className="mt-4 flex-1 flex flex-col justify-end">
          <div className="flex justify-between text-sm text-secondary-600 mb-2">
            <span>Distribución del gasto total</span>
            <span>{((totalAmount / (viewType === 'monthly' ? 2550000 : 1275000)) * 100).toFixed(1)}%</span>
          </div>
          <div className="w-full bg-secondary-200 rounded-full h-2">
            <div 
              className={`h-2 ${colors.progress} rounded-full transition-all duration-300 ${colors.text.replace('text-', 'bg-')}`}
              style={{ width: `${Math.min(((totalAmount / (viewType === 'monthly' ? 2550000 : 1275000)) * 100), 100)}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CategoryCard