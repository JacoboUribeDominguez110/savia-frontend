import { TrendingUp, TrendingDown, Target, CreditCard, Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react'

import { useUserPreferences } from '../../../../profile/context/UserPreferencesContext'
import { MOCK_FINANCIALS } from '../../../data/families.data'

const SummaryTab = () => {
    const { formatCurrency } = useUserPreferences()
    const f = MOCK_FINANCIALS
    const balance = f.income - f.expenses
    const budgetPct = Math.round((f.budget_used / f.budget_total) * 100)

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3">
                <div className="bg-primary-50 rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <TrendingUp size={15} className="text-primary-500" />
                        <span className="text-xs text-secondary-500">Ingresos</span>
                    </div>
                    <p className="text-lg font-bold text-primary-700">{formatCurrency(f.income)}</p>
                </div>
                <div className="bg-accent-50 rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <TrendingDown size={15} className="text-accent-500" />
                        <span className="text-xs text-secondary-500">Gastos</span>
                    </div>
                    <p className="text-lg font-bold text-accent-700">{formatCurrency(f.expenses)}</p>
                </div>
            </div>

            <div className={`rounded-2xl p-4 ${balance >= 0 ? 'bg-primary-50 border border-primary-100' : 'bg-red-50 border border-red-100'}`}>
                <p className="text-xs text-secondary-500 mb-1">Balance del mes</p>
                <div className="flex items-center gap-2">
                    {balance >= 0
                        ? <ArrowUpRight size={18} className="text-primary-500" />
                        : <ArrowDownRight size={18} className="text-red-500" />
                    }
                    <p className={`text-xl font-bold ${balance >= 0 ? 'text-primary-700' : 'text-red-600'}`}>
                        {formatCurrency(Math.abs(balance))}
                    </p>
                </div>
            </div>

            <div className="space-y-3">
                <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 p-4">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <Target size={15} className="text-primary-500" />
                            <span className="text-sm font-medium text-secondary-700 dark:text-secondary-200">Objetivos</span>
                        </div>
                        <span className="text-xs text-secondary-500">{f.goals_count} activos</span>
                    </div>
                    <div className="w-full bg-secondary-100 dark:bg-secondary-700 rounded-full h-2 mb-1">
                        <div className="bg-primary-500 h-2 rounded-full" style={{ width: `${f.goals_progress}%` }} />
                    </div>
                    <p className="text-xs text-secondary-500 dark:text-secondary-400">{f.goals_progress}% completado en promedio</p>
                </div>

                <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 p-4">
                    <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                            <CreditCard size={15} className="text-accent-500" />
                            <span className="text-sm font-medium text-secondary-700 dark:text-secondary-200">Deudas</span>
                        </div>
                        <span className="text-sm font-semibold text-accent-600">{formatCurrency(f.debts_total)}</span>
                    </div>
                    <p className="text-xs text-secondary-500 dark:text-secondary-400">Total pendiente de pago</p>
                </div>

                <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 p-4">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <Wallet size={15} className="text-secondary-500" />
                            <span className="text-sm font-medium text-secondary-700 dark:text-secondary-200">Presupuesto</span>
                        </div>
                        <span className="text-xs text-secondary-500 dark:text-secondary-400">{budgetPct}% usado</span>
                    </div>
                    <div className="w-full bg-secondary-100 dark:bg-secondary-700 rounded-full h-2 mb-1">
                        <div
                            className={`h-2 rounded-full ${budgetPct > 90 ? 'bg-accent-500' : 'bg-primary-500'}`}
                            style={{ width: `${Math.min(budgetPct, 100)}%` }}
                        />
                    </div>
                    <p className="text-xs text-secondary-500">
                        {formatCurrency(f.budget_used)} de {formatCurrency(f.budget_total)}
                    </p>
                </div>
            </div>

            <div>
                <h4 className="text-sm font-semibold text-secondary-700 dark:text-secondary-200 mb-3">Actividad reciente</h4>
                <div className="space-y-2">
                    {f.recent_activity.map(a => (
                        <div key={a.id} className="flex items-center justify-between bg-white dark:bg-secondary-800 rounded-xl border border-secondary-100 dark:border-secondary-700 px-4 py-3">
                            <div>
                                <p className="text-sm text-secondary-900 dark:text-white">
                                    <span className="font-medium">{a.member_name}</span>
                                    {' · '}
                                    <span className="text-secondary-500 dark:text-secondary-400">{a.action}</span>
                                </p>
                                <p className="text-xs text-secondary-400 mt-0.5">{a.date}</p>
                            </div>
                            {a.amount !== null && (
                                <span className="text-sm font-semibold text-secondary-700 dark:text-secondary-200">{formatCurrency(a.amount)}</span>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default SummaryTab
