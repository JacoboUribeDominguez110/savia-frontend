import { useState } from 'react'
import { ArrowDownLeft, Link, Calendar } from 'lucide-react'

import { useIncomeSummary } from '../hooks/useIncomeSummary'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import { generatePeriodOptions } from '../types/transactions.types'
import type { TransactionPeriod } from '../types/transactions.types'
import type { IncomeSummaryItem } from '../api/transactions.api'

const PERIOD_KEY = 'savia_incomes_period'

const IncomeCard = ({ item, formatCurrency }: { item: IncomeSummaryItem; formatCurrency: (v: number) => string }) => {
    const displayName = item.display_name ?? item.name
    const date = item.date.slice(0, 10)

    return (
        <div className="flex items-start gap-3 p-3.5 rounded-xl border border-secondary-100 dark:border-secondary-700 bg-white dark:bg-secondary-800">
            <div className={`mt-0.5 flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${item.is_reimbursement ? 'bg-blue-50 dark:bg-blue-900/20' : 'bg-green-50 dark:bg-green-900/20'}`}>
                {item.is_reimbursement
                    ? <Link size={15} className="text-blue-500 dark:text-blue-400" />
                    : <ArrowDownLeft size={15} className="text-green-500 dark:text-green-400" />
                }
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-secondary-900 dark:text-white truncate">{displayName}</p>
                    <span className="text-sm font-semibold text-green-600 dark:text-green-400 flex-shrink-0">
                        +{formatCurrency(item.value)}
                    </span>
                </div>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <span className="flex items-center gap-1 text-xs text-secondary-400 dark:text-secondary-500">
                        <Calendar size={11} />
                        {date}
                    </span>
                    {item.is_reimbursement && item.linked_expenses.length > 0 && (
                        <span className="text-xs text-blue-500 dark:text-blue-400 truncate">
                            reembolso de {item.linked_expenses.map(e => e.name).join(', ')}
                        </span>
                    )}
                </div>
            </div>
        </div>
    )
}

const IncomesTab = () => {
    const [period, setPeriod] = useState<TransactionPeriod>(() => {
        const now = new Date()
        const fallback: TransactionPeriod = `month:${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
        try {
            const stored = sessionStorage.getItem(PERIOD_KEY) as TransactionPeriod
            const valid = generatePeriodOptions().map(o => o.value as string)
            return stored && valid.includes(stored) ? stored : fallback
        } catch { return fallback }
    })

    const handlePeriodChange = (p: TransactionPeriod) => {
        setPeriod(p)
        try { sessionStorage.setItem(PERIOD_KEY, p) } catch { /* noop */ }
    }

    const { linked, unlinked, isLoading } = useIncomeSummary(period)
    const { formatCurrency } = useUserPreferences()

    const total = [...linked, ...unlinked].reduce((s, i) => s + i.value, 0)
    const reimbursedTotal = linked.reduce((s, i) => s + i.value, 0)

    return (
        <div className="space-y-6">
            {/* Selector de período */}
            <div className="flex items-center gap-2">
                <Calendar size={14} className="text-secondary-400" />
                <select
                    value={period}
                    onChange={e => handlePeriodChange(e.target.value as TransactionPeriod)}
                    className="text-sm border border-secondary-200 dark:border-secondary-700 rounded-lg px-3 py-1.5 bg-white dark:bg-secondary-800 text-secondary-700 dark:text-secondary-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                    {generatePeriodOptions().map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
            </div>

            {/* Resumen */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-100 dark:border-secondary-700 p-4">
                    <p className="text-xs text-secondary-500 dark:text-secondary-400 uppercase tracking-wide font-medium mb-1">Total ingresos</p>
                    <p className="text-xl font-bold text-green-600 dark:text-green-400">{isLoading ? '—' : formatCurrency(total)}</p>
                </div>
                <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-100 dark:border-secondary-700 p-4">
                    <p className="text-xs text-secondary-500 dark:text-secondary-400 uppercase tracking-wide font-medium mb-1">Reembolsos</p>
                    <p className="text-xl font-bold text-blue-600 dark:text-blue-400">{isLoading ? '—' : formatCurrency(reimbursedTotal)}</p>
                </div>
                <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-100 dark:border-secondary-700 p-4">
                    <p className="text-xs text-secondary-500 dark:text-secondary-400 uppercase tracking-wide font-medium mb-1">Registros</p>
                    <p className="text-xl font-bold text-secondary-900 dark:text-white">{isLoading ? '—' : linked.length + unlinked.length}</p>
                </div>
            </div>

            {isLoading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-16 bg-secondary-100 dark:bg-secondary-700 rounded-xl animate-pulse" />
                    ))}
                </div>
            ) : (
                <>
                    {/* Reembolsos */}
                    {linked.length > 0 && (
                        <div>
                            <h3 className="text-sm font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                                <Link size={13} />
                                Reembolsos ({linked.length})
                            </h3>
                            <div className="space-y-2">
                                {linked.map(item => (
                                    <IncomeCard key={item.id} item={item} formatCurrency={formatCurrency} />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Ingresos directos */}
                    {unlinked.length > 0 && (
                        <div>
                            <h3 className="text-sm font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                                <ArrowDownLeft size={13} />
                                Ingresos directos ({unlinked.length})
                            </h3>
                            <div className="space-y-2">
                                {unlinked.map(item => (
                                    <IncomeCard key={item.id} item={item} formatCurrency={formatCurrency} />
                                ))}
                            </div>
                        </div>
                    )}

                    {linked.length === 0 && unlinked.length === 0 && (
                        <div className="text-center py-16 text-secondary-400 dark:text-secondary-500">
                            <ArrowDownLeft size={32} className="mx-auto mb-3 opacity-40" />
                            <p className="text-sm">No hay ingresos en este período</p>
                        </div>
                    )}
                </>
            )}
        </div>
    )
}

export default IncomesTab
