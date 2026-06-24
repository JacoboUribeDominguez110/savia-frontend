import { Receipt, Calendar, TrendingUp } from 'lucide-react'
import { useSelector, useDispatch } from 'react-redux'

import ScheduledExpenses from '../../expenses/components/scheduled/ScheduledExpenses'
import VariableExpenses from '../../expenses/components/VariableExpenses'
import { setScheduledExpenses, setVariableExpenses } from '../../store/slices/expensesSlice'

import type { RootState, AppDispatch } from '../../store'

const Expenses = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { scheduledExpenses, variableExpenses } = useSelector((state: RootState) => state.expenses)

  const totalScheduled = scheduledExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0)
  const totalVariable = variableExpenses.reduce((sum, expense) => sum + parseFloat(expense.total || '0'), 0)
  const grandTotal = totalScheduled + totalVariable

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-secondary-900 mb-2">Gastos</h2>
        <p className="text-secondary-600">Administra tus gastos programados y variables</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-secondary-600 uppercase tracking-wide">Gastos Programados</h3>
            <div className="bg-info/10 p-2 rounded-lg">
              <Calendar size={20} className="text-info" />
            </div>
          </div>
          <p className="text-3xl font-bold text-info mb-1">${totalScheduled.toLocaleString()}</p>
          <p className="text-sm text-secondary-500">{scheduledExpenses.length} gastos programados</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-secondary-600 uppercase tracking-wide">Gastos Variables</h3>
            <div className="bg-accent/10 p-2 rounded-lg">
              <TrendingUp size={20} className="text-accent-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-accent-600 mb-1">${totalVariable.toLocaleString()}</p>
          <p className="text-sm text-secondary-500">{variableExpenses.length} gastos variables</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-secondary-600 uppercase tracking-wide">Total Gastos</h3>
            <div className="bg-error/10 p-2 rounded-lg">
              <Receipt size={20} className="text-error" />
            </div>
          </div>
          <p className="text-3xl font-bold text-error mb-1">${grandTotal.toLocaleString()}</p>
          <p className="text-sm text-secondary-500">Total mensual estimado</p>
        </div>
      </div>

      <ScheduledExpenses 
        expenses={scheduledExpenses}
        setExpenses={(expenses) => dispatch(setScheduledExpenses(expenses))}
      />

      <VariableExpenses
        expenses={variableExpenses}
        setExpenses={(action) => {
          const next = typeof action === 'function' ? action(variableExpenses) : action
          dispatch(setVariableExpenses(next))
        }}
      />
    </div>
  )
}

export default Expenses