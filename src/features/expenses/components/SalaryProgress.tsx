import { useSelector } from 'react-redux'
import { Wallet } from 'lucide-react'

import type { RootState } from '../../../store'

interface SalaryProgressProps {
    totalExpenses: number
}

const SalaryProgress = ({ totalExpenses }: SalaryProgressProps) => {
    const salary = useSelector((state: RootState) => state.salary.salary)

    if (!salary) return null

    const salaryAmount = parseFloat(salary.amount)
    if (salaryAmount <= 0) return null

    const percentage = Math.min((totalExpenses / salaryAmount) * 100, 100)
    const remaining = salaryAmount - totalExpenses
    const isOver = totalExpenses > salaryAmount

    const barColor = isOver
        ? 'bg-error'
        : percentage >= 90 ? 'bg-warning'
        : percentage >= 70 ? 'bg-yellow-400'
        : 'bg-primary-500'

    const remainingColor = isOver ? 'text-error' : 'text-primary-600'

    const fmt = (n: number) => `$${Math.abs(n).toLocaleString('es-CO')}`

    return (
        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h3 className="text-sm font-semibold text-secondary-500 uppercase tracking-wide">
                        Consumo del salario
                    </h3>
                    <p className="text-xs text-secondary-400 mt-0.5">
                        Gastos estimados vs salario mensual
                    </p>
                </div>
                <div className="bg-primary-50 p-2 rounded-lg">
                    <Wallet size={20} className="text-primary-600" />
                </div>
            </div>

            <div className="flex items-end justify-between mb-3">
                <div>
                    <span className="text-3xl font-bold text-secondary-900">
                        {percentage.toFixed(1)}%
                    </span>
                    <span className="text-sm text-secondary-500 ml-2">del salario comprometido</span>
                </div>
                <div className="text-right">
                    <p className={`text-lg font-bold ${remainingColor}`}>
                        {isOver ? '−' : '+'}{fmt(remaining)}
                    </p>
                    <p className="text-xs text-secondary-400">
                        {isOver ? 'por encima del salario' : 'disponibles'}
                    </p>
                </div>
            </div>

            <div className="w-full bg-secondary-100 rounded-full h-3 mb-4">
                <div
                    className={`h-3 rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${percentage}%` }}
                />
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-secondary-100">
                <div>
                    <p className="text-xs text-secondary-400 mb-0.5">Salario mensual</p>
                    <p className="text-sm font-semibold text-secondary-700">{fmt(salaryAmount)}</p>
                </div>
                <div>
                    <p className="text-xs text-secondary-400 mb-0.5">Total gastos estimados</p>
                    <p className="text-sm font-semibold text-secondary-700">{fmt(totalExpenses)}</p>
                </div>
            </div>
        </div>
    )
}

export default SalaryProgress
