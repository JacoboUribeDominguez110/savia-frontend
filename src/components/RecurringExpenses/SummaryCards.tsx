import { Calculator, Users } from 'lucide-react'

import { CATEGORY_VIEW_TYPES } from '../../types/view'
import type { EssentialExpenseCategory, EssentialExpenseAllocation, ViewType } from '../../types/recurring-expenses'

interface SummaryCardsProps {
  expensesCategories: EssentialExpenseCategory[]
  allocations: EssentialExpenseAllocation[]
  viewType: ViewType
}

const SummaryCards = ({ expensesCategories, allocations, viewType }: SummaryCardsProps) => {
  const totalAmount = expensesCategories.reduce((sum, expense) => sum + parseInt(expense.value), 0)
  
  const personTotals = allocations.reduce((acc, person) => {
    const personTotal = person.categories.reduce((sum, category) => sum + category.allocated_amount, 0)
    acc[person.person_name] = personTotal
    return acc
  }, {} as Record<string, number>)

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-secondary-600 uppercase tracking-wide">
            Total {viewType === CATEGORY_VIEW_TYPES.MONTHLY ? 'Mensual' : 'Quincenal'}
          </h3>
          <div className="bg-primary-100 p-2 rounded-lg">
            <Calculator size={20} className="text-primary-600" />
          </div>
        </div>
        <p className="text-3xl font-bold text-primary-600">
          ${viewType === CATEGORY_VIEW_TYPES.MONTHLY
            ? totalAmount.toLocaleString()
            : (totalAmount / 2).toLocaleString()}
        </p>
      </div>
      
      {allocations.map((person) => {
        const isJako = person.person_name.toLowerCase() === 'jako'
        const displayAmount = viewType === CATEGORY_VIEW_TYPES.MONTHLY
          ? personTotals[person.person_name] || 0
          : (personTotals[person.person_name] || 0) / 2
          
        return (
          <div key={person.person_id} className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-secondary-600 uppercase tracking-wide">
                {person.person_name}
              </h3>
              <div className={`p-2 rounded-lg ${isJako ? 'bg-accent-500/10' : 'bg-info/10'}`}>
                <Users size={20} className={isJako ? 'text-accent-600' : 'text-info'} />
              </div>
            </div>
            <p className={`text-3xl font-bold ${isJako ? 'text-accent-600' : 'text-info'}`}>
              ${displayAmount.toLocaleString()}
            </p>
          </div>
        )
      })}
    </div>
  )
}

export default SummaryCards