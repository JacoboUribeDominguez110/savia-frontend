import { useState } from 'react'

import { useSelector } from 'react-redux'
import type { RootState } from '../../store'

import { ChevronDown, ChevronUp, Repeat, DollarSign, Calendar } from 'lucide-react'

import type { AllowedColor, CategorySummary, ExpenseCategory } from '../../types/categories'
import { CATEGORY_ICONS, CATEGORY_COLORS, EXPENSE_TYPES } from '../../types/categories'
import { CATEGORY_VIEW_TYPES, type ViewType } from '../../types/view';

const getValidColor = (color: string): AllowedColor => {
  const defaultColor = 'blue';
  const validColors: AllowedColor[] = [defaultColor, 'purple', 'orange', 'emerald']
  return validColors.includes(color as AllowedColor) ? (color as AllowedColor) : defaultColor
}

interface CategoryCardProps {
  category: CategorySummary
  viewType: ViewType
}

const CategoryCard = ({ category, viewType }: CategoryCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false)

  const { salary } = useSelector((state: RootState) => state.salary);

  const colorKey = getValidColor(category.color)
  const colors = CATEGORY_COLORS[colorKey]
  const IconComponent = CATEGORY_ICONS[colorKey]
  const totalAmount = viewType === CATEGORY_VIEW_TYPES.MONTHLY ? category.monthlyTotal : category.biweeklyTotal

  const recurringExpenses = category.expenses.filter(expense => expense.type.toLowerCase() === EXPENSE_TYPES.RECURRING)
  const scheduledExpenses = category.expenses.filter(expense => expense.type.toLowerCase() === EXPENSE_TYPES.SCHEDULED)
  const variableExpenses = category.expenses.filter(expense => expense.type.toLowerCase() === EXPENSE_TYPES.VARIABLE)

  const getExpenseAmount = (expense: ExpenseCategory): number => {
    return viewType === CATEGORY_VIEW_TYPES.BIWEEKLY ? expense.total / 2 : expense.total
  }

  const getExpenseIcon = (type: string) => {
    const typeMap: Record<string, typeof Repeat | typeof Calendar | typeof DollarSign> = {
      [EXPENSE_TYPES.RECURRING]: Repeat,
      [EXPENSE_TYPES.SCHEDULED]: Calendar,
      [EXPENSE_TYPES.VARIABLE]: DollarSign
    }
    return typeMap[type.toLowerCase()] || DollarSign
  }

  const getExpenseLabel = (type: string): string => {
    const labelMap: Record<string, string> = {
      [EXPENSE_TYPES.RECURRING]: 'Recurrente',
      [EXPENSE_TYPES.SCHEDULED]: 'Programado',
      [EXPENSE_TYPES.VARIABLE]: 'Variable'
    }
    return labelMap[type.toLowerCase()] || type
  }

  const ExpensesList = ({ expenses, title }: { expenses: ExpenseCategory[], title: string }) => (
    <div className="mb-4">
      <h5 className="text-sm font-medium text-secondary-700 mb-2">{title}</h5>
      <div className="space-y-2">
        {expenses.map((expense, index) => {
          const ExpenseIcon = getExpenseIcon(expense.type)
          return (
            <div key={index} className="flex items-center justify-between p-2 bg-white rounded-lg border border-secondary-100">
              <div className="flex items-center space-x-2">
                <div className={`p-1.5 rounded ${expense.type.toLowerCase() === EXPENSE_TYPES.RECURRING ? 'bg-primary-100 text-primary-600' : 'bg-secondary-100 text-secondary-600'}`}>
                  <ExpenseIcon size={12} />
                </div>
                <div>
                  <p className="text-sm font-medium text-secondary-900">{expense.name}</p>
                  <p className="text-xs text-secondary-500">
                    {getExpenseLabel(expense.type)}
                  </p>
                </div>
              </div>
              <p className="text-sm font-semibold text-secondary-900">
                ${getExpenseAmount(expense).toLocaleString()}
              </p>
            </div>
          )
        })}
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
              {viewType === CATEGORY_VIEW_TYPES.MONTHLY ? 'por mes' : 'por quincena'}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col p-4">
        <div>
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            {category.recurringCount > 0 && (
              <div className="inline-flex items-center gap-1 px-2 py-1 bg-primary-50 border border-primary-200 rounded-full">
                <Repeat size={12} className="text-primary-600" />
                <span className="text-xs font-medium text-primary-700">Recurrentes</span>
                <span className="text-xs font-bold text-primary-900">{category.recurringCount}</span>
              </div>
            )}
            {category.scheduledCount > 0 && (
              <div className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 border border-blue-200 rounded-full">
                <Calendar size={12} className="text-blue-600" />
                <span className="text-xs font-medium text-blue-700">Programados</span>
                <span className="text-xs font-bold text-blue-900">{category.scheduledCount}</span>
              </div>
            )}
            {category.variableCount > 0 && (
              <div className="inline-flex items-center gap-1 px-2 py-1 bg-accent-50 border border-accent-200 rounded-full">
                <DollarSign size={12} className="text-accent-600" />
                <span className="text-xs font-medium text-accent-700">Variables</span>
                <span className="text-xs font-bold text-accent-900">{category.variableCount}</span>
              </div>
            )}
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
              {scheduledExpenses.length > 0 && (
                <ExpensesList expenses={scheduledExpenses} title="Gastos Programados" />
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
            <span>{((totalAmount / (salary ? Number(salary.amount) : 1)) * 100).toFixed(1)}%</span>
          </div>
          <div className="w-full bg-secondary-200 rounded-full h-2">
            <div
              className={`h-2 ${colors.progress} rounded-full transition-all duration-300 ${colors.text.replace('text-', 'bg-')}`}
              style={{ width: `${Math.min(((totalAmount / (viewType === CATEGORY_VIEW_TYPES.MONTHLY ? 2550000 : 1275000)) * 100), 100)}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CategoryCard