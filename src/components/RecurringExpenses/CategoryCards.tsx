import { useState } from 'react'
import { useDispatch } from 'react-redux'
import type { AppDispatch } from '../../store'

import useFormat from '../../hooks/useFormat'
import { getCategoryColor } from '../../utils/categoryColors'
import { updateEssentialValues } from '../../store/slices/recurringExpensesSlice'

import { Home, Save, X } from 'lucide-react'

import { CATEGORY_VIEW_TYPES } from '../../types/view'
import type { EssentialExpenseCategory, ViewType } from '../../types/recurring-expenses'

interface CategoryCardsProps {
  expensesCategories: EssentialExpenseCategory[]
  viewType: ViewType
}

const CategoryCards = ({ expensesCategories, viewType }: CategoryCardsProps) => {
  const dispatch = useDispatch<AppDispatch>()
  const [focusedInputId, setFocusedInputId] = useState<number | null>(null)

  const [originalValues, setOriginalValues] = useState<Record<number, string>>(
    expensesCategories.reduce((acc, expense) => ({
      ...acc,
      [expense.id]: expense.value
    }), {})
  )

  const [categoryValues, setCategoryValues] = useState<Record<number, string>>(
    expensesCategories.reduce((acc, expense) => ({
      ...acc,
      [expense.id]: expense.value
    }), {})
  )

  const [modifiedIds, setModifiedIds] = useState<Set<number>>(new Set())

  const { formatNumber } = useFormat();

  const handleValueChange = (id: number, newValue: string) => {
    setCategoryValues(prev => ({
      ...prev,
      [id]: newValue
    }))

    setModifiedIds(prev => {
      const newSet = new Set(prev)
      if (newValue !== originalValues[id]) {
        newSet.add(id)
      } else {
        newSet.delete(id)
      }
      return newSet
    })
  }

  const handleSave = async () => {
    try {
      const expenses = Array.from(modifiedIds).map(id => ({
        expenseId: String(id),
        value: parseInt(categoryValues[id]) || 0
      }))

      await dispatch(updateEssentialValues(expenses)).unwrap()

      const newOriginalValues = { ...originalValues }
      modifiedIds.forEach(id => {
        newOriginalValues[id] = categoryValues[id]
      })
      setOriginalValues(newOriginalValues)

      setModifiedIds(new Set())
    } catch (error) {
      console.error('Error al guardar cambios:', error)
    }
  }

  const handleDiscard = () => {
    setCategoryValues(originalValues)
    setModifiedIds(new Set())
  }

  const hasUnsavedChanges = modifiedIds.size > 0

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      {expensesCategories.map((expense) => {
        const colorScheme = getCategoryColor(expense.name)
        const isModified = modifiedIds.has(expense.id)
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

      {hasUnsavedChanges && (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 animate-in slide-in-from-bottom duration-300">
          <div className="bg-white shadow-2xl rounded-full px-6 py-3 flex gap-3 items-center border border-secondary-200">
            <button
              onClick={handleDiscard}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-secondary-700 hover:bg-secondary-100 rounded-full transition-colors"
            >
              <X size={16} />
              Descartar
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-6 py-2 text-sm font-medium text-white bg-primary-500 hover:bg-primary-600 rounded-full transition-colors shadow-lg"
            >
              <Save size={16} />
              Guardar {modifiedIds.size} {modifiedIds.size === 1 ? 'cambio' : 'cambios'}
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default CategoryCards