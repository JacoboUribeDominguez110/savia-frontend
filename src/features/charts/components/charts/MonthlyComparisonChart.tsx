import { TrendingUp, TrendingDown, Minus, CreditCard } from 'lucide-react'
import { useChartData } from '../../hooks/useCharts'
import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'
import { resolveColor } from '../../../transactions/utils/spending-analysis.utils'
import type { MonthlyExpenseCategory } from '../../../../types/charts.types'

interface MonthlyComparisonChartProps {
    chartId: string
}

const MonthlyComparisonChart = ({ chartId }: MonthlyComparisonChartProps) => {
    const { data, details, isLoading } = useChartData(chartId)
    const { formatCurrency, formatDate } = useUserPreferences()

    const categories = data as MonthlyExpenseCategory[]
    const total = (details.total as number) ?? 0
    const previousTotal = (details.previous_total as number) ?? 0
    const diff = total - previousTotal
    const pctChange = previousTotal > 0 ? ((diff / previousTotal) * 100) : 0

    const now = new Date()
    const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const currentLabel = formatDate(now, { month: 'long' })
    const previousLabel = formatDate(prevDate, { month: 'long' })

    if (isLoading) {
        return (
            <div className="flex flex-col h-full gap-4">
                <div className="h-6 w-56 bg-secondary-100 rounded animate-pulse" />
                <div className="grid grid-cols-2 gap-4">
                    {[1, 2].map(i => <div key={i} className="h-24 bg-secondary-100 rounded-xl animate-pulse" />)}
                </div>
                <div className="flex-1 bg-secondary-50 rounded-lg animate-pulse" />
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full overflow-y-auto">
            <div className="mb-5">
                <h2 className="text-xl font-semibold text-secondary-900 dark:text-white">Comparativa mensual</h2>
                <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1 capitalize">
                    {currentLabel} vs {previousLabel}
                    <span className="inline-flex items-center gap-0.5 ml-1.5 text-[10px] font-medium text-purple-500 dark:text-purple-400 cursor-default" title="Incluye gastos de TC cuando se importa el extracto">
                        <CreditCard size={9} />TC
                    </span>
                </p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl p-4 text-white">
                    <p className="text-xs font-medium text-white/70 capitalize">{previousLabel}</p>
                    <p className="text-2xl font-bold mt-1">{formatCurrency(previousTotal)}</p>
                </div>
                <div className={`rounded-xl p-4 text-white ${diff > 0 ? 'bg-gradient-to-br from-red-500 to-red-700 dark:from-rose-900 dark:to-red-950' : 'bg-gradient-to-br from-emerald-500 to-emerald-700'}`}>
                    <p className="text-xs font-medium text-white/70 capitalize">{currentLabel}</p>
                    <p className="text-2xl font-bold mt-1">{formatCurrency(total)}</p>
                </div>
            </div>

            <div className={`flex items-center gap-2 px-4 py-2.5 rounded-lg mb-5 text-sm font-medium ${
                diff === 0 ? 'bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300'
                : diff > 0 ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                : 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
            }`}>
                {diff === 0
                    ? <Minus size={16} />
                    : diff > 0
                        ? <TrendingUp size={16} />
                        : <TrendingDown size={16} />
                }
                <span>
                    {diff === 0
                        ? 'Sin cambio respecto al mes anterior'
                        : `${diff > 0 ? '+' : ''}${formatCurrency(Math.abs(diff))} (${diff > 0 ? '+' : ''}${pctChange.toFixed(1)}%) vs mes anterior`
                    }
                </span>
            </div>

            {categories.length > 0 && (
                <div>
                    <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-3">Desglose del mes actual</p>
                    <div className="space-y-2">
                        {categories.map((cat, i) => {
                            const pct = total > 0 ? (cat.amount / total) * 100 : 0
                            return (
                                <div key={i} className="flex items-center gap-3">
                                    <span
                                        className="w-2.5 h-2.5 rounded-full shrink-0"
                                        style={{ backgroundColor: resolveColor(cat.color, i) }}
                                    />
                                    <span className="text-sm text-secondary-700 dark:text-secondary-300 flex-1 truncate">{cat.name ?? 'Sin categoría'}</span>
                                    <span className="text-xs text-secondary-400 dark:text-secondary-500">{pct.toFixed(1)}%</span>
                                    <span className="text-sm font-medium text-secondary-800 dark:text-secondary-200 w-28 text-right">{formatCurrency(cat.amount)}</span>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}

export default MonthlyComparisonChart
