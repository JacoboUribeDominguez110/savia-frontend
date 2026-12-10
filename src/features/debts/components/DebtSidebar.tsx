import type { Debt, OwedItem } from '../types/debts.types'
import { formatCOP, formatDate } from '../helpers/debts.helpers'

interface DebtSidebarProps {
    debts: Debt[]
    owedItems: OwedItem[]
    monthlyPaymentTotal: number
}

const DebtSidebar = ({ debts, owedItems, monthlyPaymentTotal }: DebtSidebarProps) => {
    const sorted = [...debts].sort((a, b) => b.monthly_payment - a.monthly_payment)
    const pending = owedItems.filter(o => o.status === 'pending')
        .sort((a, b) => {
            if (!a.expected_payment_date) return 1
            if (!b.expected_payment_date) return -1
            return a.expected_payment_date.localeCompare(b.expected_payment_date)
        })

    return (
        <div className="flex flex-col gap-5">
            <div className="bg-white dark:bg-secondary-800 rounded-2xl shadow-sm border border-secondary-100 dark:border-secondary-700 p-5">
                <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-4">Compromisos mensuales</p>

                {sorted.length === 0 && (
                    <p className="text-sm text-secondary-400 text-center py-4">Sin deudas activas</p>
                )}

                <div className="space-y-3">
                    {sorted.map(debt => (
                        <div key={debt.id} className="flex items-center gap-3">
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-secondary-700 dark:text-secondary-300 truncate">{debt.name}</p>
                                <div className="mt-1.5 h-1.5 bg-secondary-100 dark:bg-secondary-700 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-red-400 rounded-full"
                                        style={{ width: `${(debt.monthly_payment / monthlyPaymentTotal) * 100}%` }}
                                    />
                                </div>
                            </div>
                            <span className="text-xs font-semibold text-secondary-700 dark:text-secondary-300 shrink-0">
                                {formatCOP(debt.monthly_payment)}
                            </span>
                        </div>
                    ))}
                </div>

                {sorted.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-secondary-100 dark:border-secondary-700 flex justify-between items-center">
                        <span className="text-xs text-secondary-500 dark:text-secondary-400">Total mensual</span>
                        <span className="text-sm font-bold text-red-500">{formatCOP(monthlyPaymentTotal)}</span>
                    </div>
                )}
            </div>

            {pending.length > 0 && (
                <div className="bg-white dark:bg-secondary-800 rounded-2xl shadow-sm border border-secondary-100 dark:border-secondary-700 p-5">
                    <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-4">Cobros pendientes</p>
                    <div className="space-y-3">
                        {pending.map(item => {
                            const isOverdue = !!item.expected_payment_date && new Date(item.expected_payment_date) < new Date()
                            return (
                                <div key={item.id} className="flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-xs font-medium text-secondary-700 dark:text-secondary-300 truncate">{item.name}</p>
                                        <p className={`text-xs mt-0.5 ${isOverdue ? 'text-red-400' : 'text-secondary-400'}`}>
                                            {formatDate(item.expected_payment_date)}
                                            {isOverdue && ' · Vencido'}
                                        </p>
                                    </div>
                                    <span className="text-xs font-semibold text-primary-600 shrink-0">{formatCOP(item.amount)}</span>
                                </div>
                            )
                        })}
                    </div>
                    <div className="mt-4 pt-3 border-t border-secondary-100 dark:border-secondary-700 flex justify-between items-center">
                        <span className="text-xs text-secondary-500 dark:text-secondary-400">Total a cobrar</span>
                        <span className="text-sm font-bold text-primary-600">
                            {formatCOP(pending.reduce((s, o) => s + o.amount, 0))}
                        </span>
                    </div>
                </div>
            )}
        </div>
    )
}

export default DebtSidebar
