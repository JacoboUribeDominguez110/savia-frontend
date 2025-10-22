import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../../store'

import useFormat from '../../hooks/useFormat'
import { getCategoryColor } from '../../utils/categoryColors'
import { updateCategoryValue } from '../../store/slices/pendingChangesSlice'

import { Home } from 'lucide-react'

import { CATEGORY_VIEW_TYPES } from '../../types/view'
import type { EssentialExpenseCategory, ViewType } from '../../types/recurring-expenses'

interface CategoryCardsProps {
  expensesCategories: EssentialExpenseCategory[]
  viewType: ViewType
}

const CategoryCards = ({ expensesCategories, viewType }: CategoryCardsProps) => {
  const dispatch = useDispatch<AppDispatch>()
  const categoryChanges = useSelector((state: RootState) => state.pendingChanges.categoryChanges)
  const originalCategoryValues = useSelector((state: RootState) => state.pendingChanges.originalCategoryValues)
  const [focusedInputId, setFocusedInputId] = useState<number | null>(null)

  const [categoryValues, setCategoryValues] = useState<Record<number, string>>(
    expensesCategories.reduce((acc, expense) => ({
      ...acc,
      [expense.id]: expense.value
    }), {})
  )

  const { formatNumber } = useFormat()

  useEffect(() => {
    if (Object.keys(categoryChanges).length === 0) {
      setCategoryValues(originalCategoryValues)
    }
  }, [categoryChanges, originalCategoryValues])

  const handleValueChange = (id: number, newValue: string) => {
    setCategoryValues(prev => ({
      ...prev,
      [id]: newValue
    }))
    dispatch(updateCategoryValue({ id, value: newValue }))
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      {expensesCategories.map((expense) => {
        const colorScheme = getCategoryColor(expense.name)
        const isModified = expense.id in categoryChanges
        return (
          <div key={expense.id} className="relative bg-white rounded-xl shadow-sm border border-secondary-200 p-4 hover:shadow-md transition-shadow">
            {isModified && (
              <div className="absolute top-2 right-2 flex items-center gap-1">
                <span className="text-xs font-medium text-warning">Pendiente</span>
                <div className="w-2 h-2 bg-warning rounded-full animate-pulse" />
              </div>
            )}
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
                  value={focusedInputId === expense.id ? (parseInt(categoryValues[expense.id]) || 0) : formatNumber(parseInt(categoryValues[expense.id]) || 0)}
                  onChange={(e) => handleValueChange(expense.id, e.target.value)}
                  onFocus={() => setFocusedInputId(expense.id)}
                  onBlur={() => setFocusedInputId(null)}
                  className="w-full pl-7 pr-3 py-2 text-sm border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors outline-none"
                  placeholder="0"
                />
              </div>
              <p className="text-xs text-secondary-500">
                {viewType === CATEGORY_VIEW_TYPES.MONTHLY ? 'Mensual' : `Quincenal: $${(parseInt(categoryValues[expense.id]) / 2).toLocaleString()}`}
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