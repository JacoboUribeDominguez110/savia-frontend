import { useState } from 'react'
import { useSelector } from 'react-redux'
import { Calculator } from 'lucide-react'

import SummaryCards from './SummaryCards'
import CategoryCards from './CategoryCards'
import ExpenseDetail from './ExpenseDetail'

import type { ViewType } from '../../types/recurring-expenses'
import type { RootState } from '../../store'

const RecurringExpenses = () => {
  const [viewType, setViewType] = useState<ViewType>('monthly')
  const { categories: expensesCategories, allocations } = useSelector((state: RootState) => state.recurringExpenses)

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-secondary-900 mb-2">Gastos Fijos</h2>
          <p className="text-secondary-600">Administra tus gastos mensuales compartidos</p>
        </div>
        
        {/* View Toggle */}
        <div className="flex bg-secondary-100 rounded-lg p-1">
          <button 
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              viewType === 'monthly' 
                ? 'bg-white text-primary-600 shadow-sm' 
                : 'text-secondary-600 hover:text-secondary-900'
            }`}
            onClick={() => setViewType('monthly')}
          >
            <Calculator size={16} className="inline mr-2" />
            Mensual
          </button>
          <button 
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              viewType === 'biweekly' 
                ? 'bg-white text-primary-600 shadow-sm' 
                : 'text-secondary-600 hover:text-secondary-900'
            }`}
            onClick={() => setViewType('biweekly')}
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
  )
}

export default RecurringExpenses