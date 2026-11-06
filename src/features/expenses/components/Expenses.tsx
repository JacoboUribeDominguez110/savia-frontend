import { Receipt, Calendar, TrendingUp } from 'lucide-react'

import ScheduledExpenses from './scheduled/ScheduledExpenses'
import VariableExpenses from './variable/VariableExpenses'
import CategoryBreakdown from './CategoryBreakdown'
import SalaryProgress from './SalaryProgress'
import { useExpenses } from '../hooks/useExpenses'

const Expenses = () => {
  const { scheduledExpenses, variableExpenses, setScheduledExpenses, setVariableExpenses } = useExpenses()

  const totalScheduled = scheduledExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0)
  const totalVariable = variableExpenses.reduce((sum, expense) => sum + parseFloat(expense ? (Number(expense.unit_value) * expense.quantity).toString() : '0'), 0)
  const grandTotal = totalScheduled + totalVariable

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-secondary-900 mb-2">Presupuestos</h2>
        <p className="text-secondary-600">Administra tus presupuestos programados y variables</p>
      </div>

      <SalaryProgress totalExpenses={grandTotal} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-secondary-600 uppercase tracking-wide">Presupuestos Programados</h3>
            <div className="bg-info/10 p-2 rounded-lg">
              <Calendar size={20} className="text-info" />
            </div>
          </div>
          <p className="text-3xl font-bold text-info mb-1">${totalScheduled.toLocaleString()}</p>
          <p className="text-sm text-secondary-500">{scheduledExpenses.length} presupuestos programados</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-secondary-600 uppercase tracking-wide">Presupuestos Variables</h3>
            <div className="bg-accent/10 p-2 rounded-lg">
              <TrendingUp size={20} className="text-accent-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-accent-600 mb-1">${totalVariable.toLocaleString()}</p>
          <p className="text-sm text-secondary-500">{variableExpenses.length} presupuestos variables</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-secondary-600 uppercase tracking-wide">Total Presupuestos</h3>
            <div className="bg-error/10 p-2 rounded-lg">
              <Receipt size={20} className="text-error" />
            </div>
          </div>
          <p className="text-3xl font-bold text-error mb-1">${grandTotal.toLocaleString()}</p>
          <p className="text-sm text-secondary-500">Total mensual estimado</p>
        </div>
      </div>

      <CategoryBreakdown />

      <ScheduledExpenses
        expenses={scheduledExpenses}
        setExpenses={setScheduledExpenses}
      />

      <VariableExpenses
        expenses={variableExpenses}
        setExpenses={setVariableExpenses}
      />
    </div>
  )
}

export default Expenses
