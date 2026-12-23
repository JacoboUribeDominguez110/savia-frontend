import { useSelector } from 'react-redux'
import { Wallet } from 'lucide-react'

import { useIncomeSummary } from '../../transactions/hooks/useIncomeSummary'
import type { RootState } from '../../../store'

interface SalaryProgressProps {
    totalExpenses: number
    period?: `month:${string}`
}

const currentMonthPeriod = (): `month:${string}` => {
    const now = new Date()
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    return `month:${ym}`
}

const SalaryProgress = ({ totalExpenses, period }: SalaryProgressProps) => {
    const salary = useSelector((state: RootState) => state.salary.salary)
    const { linked, available, unlinked } = useIncomeSummary(period ?? currentMonthPeriod())

    if (!salary) return null

    const salaryAmount = parseFloat(salary.amount)
    if (salaryAmount <= 0) return null

    const totalActualIncome = [...linked, ...available, ...unlinked].reduce((s, t) => s + t.value, 0)
    const hasExtraIncome = totalActualIncome > salaryAmount
    const totalIncome = totalActualIncome > 0 ? totalActualIncome : salaryAmount

    const percentage = Math.min((totalExpenses / totalIncome) * 100, 100)
    const remaining = totalIncome - totalExpenses
    const isOver = totalExpenses > totalIncome

    const barColor = isOver
        ? 'bg-error'
        : percentage >= 90 ? 'bg-warning'
        : percentage >= 70 ? 'bg-yellow-400'
        : 'bg-primary-500'

    const remainingColor = isOver ? 'text-error' : 'text-primary-600'

    const fmt = (n: number) => `$${Math.abs(n).toLocaleString('es-CO')}`

    return (
        <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-6">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h3 className="text-sm font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">
                        Consumo del salario
                    </h3>
                    <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">
                        {hasExtraIncome ? 'Gastos vs ingresos del mes' : 'Gastos vs salario mensual'}
                    </p>
                </div>
                <div className="bg-primary-50 dark:bg-primary-900/30 p-2 rounded-lg">
                    <Wallet size={20} className="text-primary-600 dark:text-primary-400" />
                </div>
            </div>

            <div className="flex items-end justify-between mb-3">
                <div>
                    <span className="text-3xl font-bold text-secondary-900 dark:text-white">
                        {percentage.toFixed(1)}%
                    </span>
                    <span className="text-sm text-secondary-500 dark:text-secondary-400 ml-2">
                        {hasExtraIncome ? 'del ingreso comprometido' : 'del salario comprometido'}
                    </span>
                </div>
                <div className="text-right">
                    <p className={`text-lg font-bold ${remainingColor}`}>
                        {isOver ? '−' : '+'}{fmt(remaining)}
                    </p>
                    <p className="text-xs text-secondary-400 dark:text-secondary-500">
                        {isOver ? 'por encima del ingreso' : 'disponibles'}
                    </p>
                </div>
            </div>

            <div className="w-full bg-secondary-100 dark:bg-secondary-700 rounded-full h-3 mb-4">
                <div
                    className={`h-3 rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${percentage}%` }}
                />
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-secondary-100 dark:border-secondary-700">
                <div>
                    <p className="text-xs text-secondary-400 dark:text-secondary-500 mb-0.5">
                        {hasExtraIncome ? 'Ingresos del mes' : 'Salario mensual'}
                    </p>
                    <p className="text-sm font-semibold text-secondary-700 dark:text-secondary-200">{fmt(totalIncome)}</p>
                </div>
                <div>
                    <p className="text-xs text-secondary-400 dark:text-secondary-500 mb-0.5">Total gastos</p>
                    <p className="text-sm font-semibold text-secondary-700 dark:text-secondary-200">{fmt(totalExpenses)}</p>
                </div>
            </div>
        </div>
    )
}

export default SalaryProgress
