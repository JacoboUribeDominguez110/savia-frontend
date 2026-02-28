import { useSelector } from 'react-redux'
import type { RootState } from '../../store'
import { Skeleton } from 'primereact/skeleton'

import { DollarSign, Wallet, TrendingDown, TrendingUp } from 'lucide-react'

const FinancialSummary = () => {
  const { salary, loading, error } = useSelector((state: RootState) => state.salary)
  const { scheduledExpenses, variableExpenses } = useSelector((state: RootState) => state.expenses)

  if (error) {
    console.error('Error fetching salary:', error)
  }

  const monthlySalary = salary ? parseFloat(salary.amount) : 0
  const biweeklySalary = monthlySalary / 2

  const calculateBiweeklyTotal = () => {
    let total = 0

    scheduledExpenses.forEach(expense => {
      total += parseFloat(expense.amount) / 2
    })

    variableExpenses.forEach(expense => {
      total += (parseFloat(expense.unit_value) * (expense.participants.length || 1)) / 2
    })

    return total
  }

  const biweeklyTotal = calculateBiweeklyTotal()
  const remaining = biweeklySalary - biweeklyTotal

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-secondary-900 mb-2">Resumen Financiero</h2>
          <p className="text-secondary-600">Vista general de tus ingresos y gastos quincenales</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <Skeleton width="6rem" height="0.75rem" />
              <Skeleton shape="circle" size="2.5rem" />
            </div>
            <Skeleton width="8rem" height="2rem" />
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <Skeleton width="7rem" height="0.75rem" />
              <Skeleton shape="circle" size="2.5rem" />
            </div>
            <Skeleton width="8rem" height="2rem" />
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <Skeleton width="6rem" height="0.75rem" />
              <Skeleton shape="circle" size="2.5rem" />
            </div>
            <Skeleton width="8rem" height="2rem" />
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <Skeleton width="5rem" height="0.75rem" />
              <Skeleton shape="circle" size="2.5rem" />
            </div>
            <Skeleton width="8rem" height="2rem" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-secondary-900 mb-2">Resumen Financiero</h2>
        <p className="text-secondary-600">Vista general de tus ingresos y gastos quincenales</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-secondary-600 uppercase tracking-wide">
              Salario Mensual
            </h3>
            <div className="bg-primary-100 p-2 rounded-lg">
              <DollarSign size={20} className="text-primary-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-primary-600">
            {formatCurrency(monthlySalary)}
          </p>
        </div>

        {/* Biweekly Salary */}
        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-secondary-600 uppercase tracking-wide">
              Salario Quincenal
            </h3>
            <div className="bg-success/10 p-2 rounded-lg">
              <Wallet size={20} className="text-success" />
            </div>
          </div>
          <p className="text-2xl font-bold text-success">
            {formatCurrency(biweeklySalary)}
          </p>
        </div>

        {/* Biweekly Total Expenses */}
        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-secondary-600 uppercase tracking-wide">
              Total Gastos
            </h3>
            <div className="bg-error/10 p-2 rounded-lg">
              <TrendingDown size={20} className="text-error" />
            </div>
          </div>
          <p className="text-2xl font-bold text-error">
            {formatCurrency(biweeklyTotal)}
          </p>
        </div>

        {/* Remaining Amount */}
        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-secondary-600 uppercase tracking-wide">
              Sobrante
            </h3>
            <div className={`${remaining >= 0 ? 'bg-accent/10' : 'bg-warning/10'} p-2 rounded-lg`}>
              <TrendingUp size={20} className={remaining >= 0 ? 'text-accent-600' : 'text-warning'} />
            </div>
          </div>
          <p className={`text-2xl font-bold ${remaining >= 0 ? 'text-accent-600' : 'text-warning'}`}>
            {formatCurrency(remaining)}
          </p>
        </div>
      </div>
    </div>
  )
}

export default FinancialSummary
