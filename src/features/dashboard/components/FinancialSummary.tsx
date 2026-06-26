import { useSelector } from 'react-redux'
import { DollarSign, Wallet, TrendingDown, TrendingUp } from 'lucide-react'

import FinancialSummaryLoader from './loaders/FinancialSummaryLoader'
import { formatCurrency } from '../utils/dashboard.helpers'
import { useExpenses } from '../../expenses/hooks/useExpenses'

import type { RootState } from '../../../store'

const FinancialSummary = () => {
    const { salary, loading, error } = useSelector((state: RootState) => state.salary)
    const { scheduledExpenses, variableExpenses } = useExpenses()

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
            total += parseFloat(expense.unit_value) / 2
        })
        return total
    }

    const biweeklyTotal = calculateBiweeklyTotal()
    const remaining = biweeklySalary - biweeklyTotal


    if (loading) {
        return (
            <div className="space-y-3">
                <p className="text-xs font-semibold text-secondary-500 uppercase tracking-wide">Resumen Financiero</p>
                <FinancialSummaryLoader />
            </div>
        )
    }

    return (
        <div className="space-y-3">
            <p className="text-xs font-semibold text-secondary-500 uppercase tracking-wide">Resumen Financiero</p>

            <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-5 hover:shadow-md transition-shadow duration-200">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-xs font-semibold text-secondary-500 uppercase tracking-wide">Salario Mensual</h3>
                        <div className="bg-gradient-to-br from-primary-400 to-accent-500 p-1.5 rounded-lg">
                            <DollarSign size={13} className="text-white" />
                        </div>
                    </div>
                    <p className="text-xl font-bold text-primary-600">{formatCurrency(monthlySalary)}</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-5 hover:shadow-md transition-shadow duration-200">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-xs font-semibold text-secondary-500 uppercase tracking-wide">Salario Quincenal</h3>
                        <div className="bg-gradient-to-br from-primary-400 to-accent-500 p-1.5 rounded-lg">
                            <Wallet size={13} className="text-white" />
                        </div>
                    </div>
                    <p className="text-xl font-bold text-primary-600">{formatCurrency(biweeklySalary)}</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-5 hover:shadow-md transition-shadow duration-200">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-xs font-semibold text-secondary-500 uppercase tracking-wide">Gastos Estimados</h3>
                        <div className="bg-accent-100 p-1.5 rounded-lg">
                            <TrendingDown size={13} className="text-accent-600" />
                        </div>
                    </div>
                    <p className="text-xl font-bold text-accent-600">{formatCurrency(biweeklyTotal)}</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-5 hover:shadow-md transition-shadow duration-200">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-xs font-semibold text-secondary-500 uppercase tracking-wide">Sobrante Estimado</h3>
                        <div className={`${remaining >= 0 ? 'bg-primary-100' : 'bg-accent-100'} p-1.5 rounded-lg`}>
                            <TrendingUp size={13} className={remaining >= 0 ? 'text-primary-600' : 'text-accent-600'} />
                        </div>
                    </div>
                    <p className={`text-xl font-bold ${remaining >= 0 ? 'text-primary-600' : 'text-accent-600'}`}>
                        {formatCurrency(remaining)}
                    </p>
                </div>
            </div>
        </div>
    )
}

export default FinancialSummary
