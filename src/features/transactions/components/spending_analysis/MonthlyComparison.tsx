import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChevronDown, Plus, X, GitCompare } from 'lucide-react'
import { useSelector } from 'react-redux'
import { fetchSpendingAnalysis } from '../../api/transactions.api'
import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'
import { generatePeriodOptions } from '../../types/transactions.types'
import type { TransactionPeriod } from '../../types/transactions.types'
import type { RootState } from '../../../../store'

const MONTH_COLORS = ['#6366f1', '#10b981', '#f59e0b']

interface MonthlyComparisonProps {
    defaultPeriod: TransactionPeriod
}

const prevMonthOf = (period: TransactionPeriod): TransactionPeriod => {
    const base = period.startsWith('month:') ? period.slice(6).split('-').map(Number) : null
    const d = base
        ? new Date(base[0], base[1] - 2, 1)
        : new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)
    return `month:${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

const MonthlyComparison = ({ defaultPeriod }: MonthlyComparisonProps) => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const { formatCurrency } = useUserPreferences()
    const periodOptions = generatePeriodOptions()

    const [periods, setPeriods] = useState<TransactionPeriod[]>([defaultPeriod, prevMonthOf(defaultPeriod)])
    const [collapsed, setCollapsed] = useState(false)

    const q0 = useQuery({ queryKey: ['spending-analysis', userId, periods[0]], queryFn: () => fetchSpendingAnalysis(userId, periods[0]), select: r => r.data, staleTime: 5 * 60 * 1000, enabled: !!periods[0] })
    const q1 = useQuery({ queryKey: ['spending-analysis', userId, periods[1]], queryFn: () => fetchSpendingAnalysis(userId, periods[1]), select: r => r.data, staleTime: 5 * 60 * 1000, enabled: !!periods[1] })
    const q2 = useQuery({ queryKey: ['spending-analysis', userId, periods[2]], queryFn: () => fetchSpendingAnalysis(userId, periods[2]), select: r => r.data, staleTime: 5 * 60 * 1000, enabled: !!periods[2] })
    const queries = [q0, q1, q2].slice(0, periods.length)

    const isLoading = queries.some(q => q.isLoading)

    // eslint-disable-next-line react-hooks/exhaustive-deps
    const chartData = useMemo(() => {
        const allBudgets = new Map<number, { name: string; amounts: number[] }>()
        queries.forEach((q, i) => {
            q.data?.budget_grid?.forEach(b => {
                if (!allBudgets.has(b.budget_id)) {
                    allBudgets.set(b.budget_id, { name: b.name, amounts: new Array(periods.length).fill(0) })
                }
                allBudgets.get(b.budget_id)!.amounts[i] = b.spent
            })
        })
        return [...allBudgets.values()]
            .sort((a, b) => Math.max(...b.amounts) - Math.max(...a.amounts))
            .slice(0, 15)
    }, [q0.data, q1.data, q2.data, periods.length])

    const maxAmount = Math.max(...chartData.flatMap(d => d.amounts), 1)

    const getLabel = (p: TransactionPeriod) =>
        periodOptions.find(o => o.value === p)?.label ?? String(p)

    return (
        <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm overflow-hidden">
            <div
                className="px-5 py-3.5 border-b border-secondary-100 dark:border-secondary-700 flex items-center justify-between cursor-pointer hover:bg-secondary-50 dark:hover:bg-secondary-700/40 transition-colors"
                onClick={() => setCollapsed(c => !c)}
            >
                <div className="flex items-center gap-2">
                    <GitCompare size={15} className="text-indigo-500" />
                    <h3 className="text-sm font-semibold text-secondary-900 dark:text-white uppercase tracking-wide">Comparar meses</h3>
                </div>
                <ChevronDown size={16} className={`text-secondary-400 transition-transform ${collapsed ? '' : 'rotate-180'}`} />
            </div>

            {!collapsed && (
                <div className="p-4 space-y-4">
                    {/* Month selectors */}
                    <div className="flex items-center gap-2 flex-wrap">
                        {periods.map((p, i) => (
                            <div key={i} className="flex items-center gap-1">
                                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: MONTH_COLORS[i] }} />
                                <select
                                    value={p}
                                    onChange={e => {
                                        const next = [...periods]
                                        next[i] = e.target.value as TransactionPeriod
                                        setPeriods(next)
                                    }}
                                    className="text-xs border border-secondary-200 dark:border-secondary-700 rounded-lg px-2 py-1 bg-white dark:bg-secondary-800 text-secondary-700 dark:text-secondary-200 focus:outline-none focus:ring-1 focus:ring-primary-400"
                                >
                                    {periodOptions.map(opt => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                                {periods.length > 2 && (
                                    <button
                                        onClick={e => { e.stopPropagation(); setPeriods(prev => prev.filter((_, j) => j !== i)) }}
                                        className="p-0.5 text-secondary-300 hover:text-red-400 transition-colors"
                                    >
                                        <X size={12} />
                                    </button>
                                )}
                            </div>
                        ))}
                        {periods.length < 3 && (
                            <button
                                onClick={e => {
                                    e.stopPropagation()
                                    const used = new Set(periods)
                                    const next = periodOptions.find(o => !used.has(o.value as TransactionPeriod))
                                    if (next) setPeriods(prev => [...prev, next.value as TransactionPeriod])
                                }}
                                className="flex items-center gap-1 text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
                            >
                                <Plus size={12} /> Agregar mes
                            </button>
                        )}
                    </div>

                    {/* Chart */}
                    {isLoading ? (
                        <div className="h-40 bg-secondary-50 dark:bg-secondary-700 rounded-lg animate-pulse" />
                    ) : chartData.length === 0 ? (
                        <p className="text-sm text-secondary-400 py-6 text-center">Sin datos para comparar</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <div className="min-w-[320px] space-y-2">
                                {chartData.map(cat => (
                                    <div key={cat.name} className="flex items-start gap-2">
                                        <span
                                            className="text-xs text-secondary-500 dark:text-secondary-400 w-28 shrink-0 text-right pt-1 truncate"
                                            title={cat.name}
                                        >
                                            {cat.name}
                                        </span>
                                        <div className="flex-1 flex flex-col gap-0.5">
                                            {cat.amounts.map((amt, i) => {
                                                const pct = (amt / maxAmount) * 100
                                                return (
                                                    <div
                                                        key={i}
                                                        title={`${getLabel(periods[i])}: ${formatCurrency(amt)}`}
                                                        className="flex items-center gap-1.5"
                                                    >
                                                        <div
                                                            className="h-4 rounded-sm transition-all duration-300"
                                                            style={{
                                                                width: `${Math.max(pct, amt > 0 ? 1 : 0)}%`,
                                                                minWidth: amt > 0 ? '4px' : '0',
                                                                background: MONTH_COLORS[i],
                                                                opacity: 0.82,
                                                            }}
                                                        />
                                                        {amt > 0 && (
                                                            <span className="text-[10px] text-secondary-400 dark:text-secondary-500 shrink-0">
                                                                {formatCurrency(amt)}
                                                            </span>
                                                        )}
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Legend */}
                            <div className="flex items-center gap-4 mt-3 pt-2 border-t border-secondary-100 dark:border-secondary-700 flex-wrap">
                                {periods.map((p, i) => (
                                    <div key={i} className="flex items-center gap-1.5">
                                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: MONTH_COLORS[i] }} />
                                        <span className="text-xs text-secondary-500 dark:text-secondary-400">{getLabel(p)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export default MonthlyComparison
