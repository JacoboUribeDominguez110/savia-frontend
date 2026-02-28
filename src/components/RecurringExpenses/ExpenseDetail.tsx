import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../../store'
import { Home } from 'lucide-react'
import { Slider } from 'primereact/slider'
import { CATEGORY_VIEW_TYPES } from '../../types/view'
import type { EssentialExpenseAllocation, ViewType } from '../../types/recurring-expenses'
import { getCategoryColor } from '../../utils/categoryColors'
import { updateAllocationPercentage } from '../../store/slices/pendingChangesSlice'

interface ExpenseDetailProps {
  allocations: EssentialExpenseAllocation[]
  viewType: ViewType
}

const ExpenseDetail = ({ allocations, viewType }: ExpenseDetailProps) => {
  const dispatch = useDispatch<AppDispatch>()
  const allocationChanges = useSelector((state: RootState) => state.pendingChanges.allocationChanges)
  const originalAllocationPercentages = useSelector((state: RootState) => state.pendingChanges.originalAllocationPercentages)
  const [localAllocations, setLocalAllocations] = useState<EssentialExpenseAllocation[]>(allocations)

  useEffect(() => {
    setLocalAllocations(allocations)
  }, [allocations])

  useEffect(() => {
    if (Object.keys(allocationChanges).length === 0) {
      const restoredAllocations = allocations.map(person => ({
        ...person,
        categories: person.categories.map(category => {
          const originalPercentage = originalAllocationPercentages[category.allocation_id]
          if (originalPercentage !== undefined) {
            return {
              ...category,
              percentage: originalPercentage,
              allocated_amount: (category.total_amount * originalPercentage) / 100
            }
          }
          return category
        })
      }))
      setLocalAllocations(restoredAllocations)
    }
  }, [allocationChanges, originalAllocationPercentages, allocations])

  const handlePercentageChange = (allocationId: number, personId: number, categoryId: number, newPercentage: number) => {
    setLocalAllocations(prev => prev.map(person => {
      if (person.person_id === personId) {
        return {
          ...person,
          categories: person.categories.map(category => {
            if (category.allocation_id === allocationId) {
              const newAllocatedAmount = (category.total_amount * newPercentage) / 100
              return {
                ...category,
                percentage: newPercentage,
                allocated_amount: newAllocatedAmount
              }
            }
            return category
          })
        }
      }
      return person
    }))

    dispatch(updateAllocationPercentage({ allocationId, personId, categoryId, percentage: newPercentage }))
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-secondary-900">Detalle de Gastos</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {localAllocations.flatMap((person, personIndex) =>
          person.categories.map(category => {
            const colorScheme = getCategoryColor(category.expense_name)
            const isModified = category.allocation_id in allocationChanges
            return (
              <div key={`${person.person_id}-${category.allocation_id}`} className="relative bg-white rounded-xl shadow-sm border border-secondary-200 p-4 hover:shadow-md transition-shadow">
                {isModified && (
                  <div className="absolute top-2 right-2 flex items-center gap-1">
                    <span className="text-xs font-medium text-warning">Pendiente</span>
                    <div className="w-2 h-2 bg-warning rounded-full animate-pulse" />
                  </div>
                )}
                <div className="text-center space-y-4">
                  <div>
                    <div className={`${colorScheme.bg} p-3 rounded-lg inline-flex mb-2`}>
                      <Home size={20} className={colorScheme.text} />
                    </div>
                  <h4 className="text-sm font-medium text-secondary-900">{category.expense_name}</h4>
                  <p className="text-xs text-secondary-500">
                    ${viewType === CATEGORY_VIEW_TYPES.MONTHLY
                      ? category.total_amount.toLocaleString()
                      : (category.total_amount / 2).toLocaleString()}
                    {viewType === CATEGORY_VIEW_TYPES.MONTHLY ? ' mensual' : ' quincenal'}
                  </p>
                </div>
                
                <div className={`flex flex-col gap-4 rounded-lg p-3 ${
                  personIndex % 2 !== 0 ? 'bg-accent-500/5' : 'bg-info/5'
                }`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-xs font-medium ${
                      personIndex % 2 !== 0 ? 'text-accent-600' : 'text-info'
                    }`}>
                      {person.person_name}
                    </span>
                    <div className="flex items-center space-x-1">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={category.percentage}
                        onChange={(e) => {
                          const value = e.target.value
                          if (value === '') {
                            return
                          }
                          const numValue = Math.min(100, Math.max(0, parseFloat(value) || 0))
                          handlePercentageChange(category.allocation_id, person.person_id, category.category_id, numValue)
                        }}
                        onBlur={(e) => {
                          const value = e.target.value
                          if (value === '') {
                            handlePercentageChange(category.allocation_id, person.person_id, category.category_id, 0)
                          }
                        }}
                        className={`w-12 text-xs font-semibold bg-transparent border text-center focus:outline-none focus:ring-1 rounded px-1 py-0.5 ${
                          personIndex % 2 !== 0
                            ? 'text-accent-600 border-accent/20 focus:ring-accent-400'
                            : 'text-info border-info/20 focus:ring-info/40'
                        }`}
                      />
                      <span className={`text-xs font-semibold ${
                        personIndex % 2 !== 0 ? 'text-accent-600' : 'text-info'
                      }`}>%</span>
                    </div>
                  </div>
                  <Slider
                    value={category.percentage}
                    onChange={(e) => handlePercentageChange(category.allocation_id, person.person_id, category.category_id, e.value as number)}
                    min={0}
                    max={100}
                    className="w-full"
                    style={{ 
                      height: '8px',
                      background: '#e2e8f0'
                    }}
                    pt={{
                      handle: {
                        style: {
                          backgroundColor: personIndex % 2 !== 0 ? '#d946ef' : '#3b82f6',
                          borderColor: personIndex % 2 !== 0 ? '#d946ef' : '#3b82f6',
                          width: '20px',
                          height: '20px',
                          transform: 'translateY(-50%)'
                        }
                      },
                      range: {
                        style: {
                          backgroundColor: personIndex % 2 !== 0 ? '#d946ef' : '#3b82f6',
                        }
                      }
                    }}
                  />
                  <div className="text-center">
                    <span className={`text-sm font-semibold ${
                      personIndex % 2 !== 0 ? 'text-accent-600' : 'text-info'
                    }`}>
                      ${viewType === CATEGORY_VIEW_TYPES.MONTHLY
                        ? category.allocated_amount.toLocaleString()
                        : (category.allocated_amount / 2).toLocaleString()}
                    </span>
                  </div>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default ExpenseDetail