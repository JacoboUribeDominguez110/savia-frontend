import { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import type { AppDispatch, RootState } from '../../store'
import { Calculator } from 'lucide-react'

import SummaryCards from './SummaryCards'
import CategoryCards from './CategoryCards'
import ExpenseDetail from './ExpenseDetail'
import PendingChangesButton from './PendingChangesButton'

import { CATEGORY_VIEW_TYPES, type ViewType } from '../../types/view'
import { initializeCategoryValues, initializeAllocationPercentages, discardAllChanges, commitCategoryChanges, commitAllocationChanges } from '../../store/slices/pendingChangesSlice'
import { updateEssentialValues, updateAllocationPercentages } from '../../store/slices/recurringExpensesSlice'

const RecurringExpenses = () => {
  const dispatch = useDispatch<AppDispatch>()
  const [viewType, setViewType] = useState<ViewType>(CATEGORY_VIEW_TYPES.MONTHLY)
  const [isSaving, setIsSaving] = useState(false)

  const { categories: expensesCategories, allocations } = useSelector((state: RootState) => state.recurringExpenses)
  const { categoryChanges, allocationChanges } = useSelector((state: RootState) => state.pendingChanges)

  useEffect(() => {
    const categoryValues = expensesCategories.reduce((acc, expense) => ({
      ...acc,
      [expense.id]: expense.value
    }), {} as Record<number, string>)
    dispatch(initializeCategoryValues(categoryValues))

    const allocationPercentages: Record<number, number> = {}
    allocations.forEach(person => {
      person.categories.forEach(category => {
        allocationPercentages[category.allocation_id] = category.percentage
      })
    })
    dispatch(initializeAllocationPercentages(allocationPercentages))
  }, [expensesCategories, allocations, dispatch])

  const totalChanges = Object.keys(categoryChanges).length + Object.keys(allocationChanges).length

  const handleSaveAll = async () => {
    setIsSaving(true)
    try {
      const promises = []

      if (Object.keys(categoryChanges).length > 0) {
        const expenses = Object.entries(categoryChanges).map(([id, value]) => ({
          expenseId: String(id),
          value: parseInt(value as string) || 0
        }))
        promises.push(dispatch(updateEssentialValues(expenses)).unwrap())
      }

      if (Object.keys(allocationChanges).length > 0) {
        const allocationsToUpdate = Object.values(allocationChanges).map(change => ({
          allocationId: change.allocationId,
          percentage: change.percentage
        }))
        promises.push(dispatch(updateAllocationPercentages(allocationsToUpdate)).unwrap())
      }

      await Promise.all(promises)

      dispatch(commitCategoryChanges())
      dispatch(commitAllocationChanges())
    } catch (error) {
      console.error('Error al guardar cambios:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDiscardAll = () => {
    dispatch(discardAllChanges())
  }

  return (
    <>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold text-secondary-900 mb-2">Gastos Fijos</h2>
            <p className="text-secondary-600">Administra tus gastos mensuales compartidos</p>
          </div>

          <div className="flex bg-secondary-100 rounded-lg p-1">
            <button
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                viewType === CATEGORY_VIEW_TYPES.MONTHLY
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-secondary-600 hover:text-secondary-900'
              }`}
              onClick={() => setViewType(CATEGORY_VIEW_TYPES.MONTHLY)}
            >
              <Calculator size={16} className="inline mr-2" />
              Mensual
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                viewType === CATEGORY_VIEW_TYPES.BIWEEKLY
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-secondary-600 hover:text-secondary-900'
              }`}
              onClick={() => setViewType(CATEGORY_VIEW_TYPES.BIWEEKLY)}
            >
              <Calculator size={16} className="inline mr-2" />
              Quincenal
            </button>
          </div>
        </div>

        <SummaryCards expensesCategories={expensesCategories} allocations={allocations} viewType={viewType} />

        <CategoryCards
          expensesCategories={expensesCategories}
          viewType={viewType}
        />

        <ExpenseDetail
          allocations={allocations}
          viewType={viewType}
        />
      </div>

      <PendingChangesButton
        totalChanges={totalChanges}
        onSave={handleSaveAll}
        onDiscard={handleDiscardAll}
        isLoading={isSaving}
      />
    </>
  )
}

export default RecurringExpenses