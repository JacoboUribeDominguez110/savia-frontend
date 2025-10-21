import { useState } from 'react'

import { Home } from 'lucide-react'

import { CATEGORY_VIEW_TYPES } from '../../types/view'
import type { EssentialExpenseCategory, ViewType } from '../../types/recurring-expenses'
import { getCategoryColor } from '../../utils/categoryColors'

interface CategoryCardsProps {
  expensesCategories: EssentialExpenseCategory[]
  viewType: ViewType
}

const CategoryCards = ({ expensesCategories, viewType }: CategoryCardsProps) => {
  const [focusedInputId, setFocusedInputId] = useState<number | null>(null)

  const formatNumber = (value: number): string => {
    if (value >= 1000000) {
      const millions = Math.floor(value / 1000000)
      const thousands = Math.floor((value % 1000000) / 1000)
      const hundreds = value % 1000
      
      if (thousands === 0 && hundreds === 0) {
        return `${millions}'000.000`
      } else if (hundreds === 0) {
        return `${millions}'${thousands.toString().padStart(3, '0')}.000`
      } else {
        return `${millions}'${thousands.toString().padStart(3, '0')}.${hundreds.toString().padStart(3, '0')}`
      }
    } else if (value >= 1000) {
      const thousands = Math.floor(value / 1000)
      const hundreds = value % 1000
      
      if (hundreds === 0) {
        return `${thousands}.000`
      } else {
        return `${thousands}.${hundreds.toString().padStart(3, '0')}`
      }
    }
    return value.toString()
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      {expensesCategories.map((expense) => {
        const colorScheme = getCategoryColor(expense.name)
        return (
          <div key={expense.id} className="bg-white rounded-xl shadow-sm border border-secondary-200 p-4 hover:shadow-md transition-shadow">
            <div className="text-center">
              <div className={`${colorScheme.bg} p-3 rounded-lg inline-flex mb-3`}>
                <Home size={24} className={colorScheme.text} />
              </div>
            <h4 className="text-sm font-medium text-secondary-900 mb-2">{expense.name}</h4>
            <div className="space-y-2">
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-500 text-sm">$</span>
                <input
                  type={focusedInputId === expense.id ? "number" : "text"}
                  value={focusedInputId === expense.id ? (parseInt(expense.value) || 0) : formatNumber(parseInt(expense.value) || 0)}
                  onFocus={() => setFocusedInputId(expense.id)}
                  onBlur={() => setFocusedInputId(null)}
                  className="w-full pl-7 pr-3 py-2 text-sm border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                  placeholder="0"
                />
              </div>
              <p className="text-xs text-secondary-500">
                {viewType === CATEGORY_VIEW_TYPES.MONTHLY ? 'Mensual' : `Quincenal: $${(parseInt(expense.value) / 2).toLocaleString()}`}
              </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default CategoryCards