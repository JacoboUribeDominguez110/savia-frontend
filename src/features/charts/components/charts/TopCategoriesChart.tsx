import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    Cell,
    ResponsiveContainer,
    CartesianGrid,
} from 'recharts'
import { CreditCard } from 'lucide-react'

import { useChartData } from '../../hooks/useCharts'
import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'
import { resolveColor } from '../../../transactions/utils/spending-analysis.utils'
import type { MonthlyExpenseCategory } from '../../../../types/charts.types'

interface TopCategoriesChartProps {
    chartId: string
}

const TopCategoriesChart = ({ chartId }: TopCategoriesChartProps) => {
    const { data, details, isLoading } = useChartData(chartId)
    const { formatCurrency, formatDate } = useUserPreferences()

    const allCategories = data as MonthlyExpenseCategory[]
    const total = (details.total as number) ?? 0
    const top5 = allCategories.slice(0, 5)

    const now = new Date()
    const monthLabel = formatDate(now, { month: 'long', year: 'numeric' })

    if (isLoading) {
        return (
            <div className="flex flex-col h-full gap-4">
                <div className="h-6 w-64 bg-secondary-100 rounded animate-pulse" />
                <div className="flex-1 bg-secondary-50 rounded-lg animate-pulse" />
            </div>
        )
    }

    if (top5.length === 0) {
        return (
            <div className="flex flex-col h-full items-center justify-center text-secondary-400 gap-2">
                <p className="text-sm">Sin datos de gastos para este mes</p>
            </div>
        )
    }

    const chartData = top5.map((cat, i) => ({
        name: cat.name ?? 'Sin categoría',
        amount: cat.amount,
        color: resolveColor(cat.color, i),
        pct: total > 0 ? (cat.amount / total) * 100 : 0,
    }))

    return (
        <div className="flex flex-col h-full">
            <div className="mb-5">
                <h2 className="text-xl font-semibold text-secondary-900 dark:text-white">Top 5 categorías</h2>
                <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1 capitalize">
                    {monthLabel}
                    <span className="inline-flex items-center gap-0.5 ml-1.5 text-[10px] font-medium text-purple-500 dark:text-purple-400 cursor-default" title="Incluye gastos de TC cuando se importa el extracto">
                        <CreditCard size={9} />TC
                    </span>
                </p>
            </div>

            <div className="flex flex-col lg:flex-row gap-4 flex-1 min-h-0">
                <div className="w-full lg:w-2/3 min-h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={chartData}
                            layout="vertical"
                            margin={{ top: 4, right: 12, left: 4, bottom: 4 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                            <XAxis
                                type="number"
                                tickFormatter={(v) => formatCurrency(v as number)}
                                tick={{ fontSize: 10, fill: '#94a3b8' }}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                type="category"
                                dataKey="name"
                                width={140}
                                tick={{ fontSize: 12, fill: '#475569' }}
                                tickLine={false}
                                axisLine={false}
                            />
                            <Tooltip
                                formatter={(value) => [formatCurrency(Number(value)), 'Monto']}
                                contentStyle={{
                                    borderRadius: '0.75rem',
                                    border: '1px solid #e2e8f0',
                                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                                    fontSize: 12,
                                }}
                            />
                            <Bar dataKey="amount" radius={[0, 4, 4, 0]} maxBarSize={24}>
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="w-full lg:w-1/3 space-y-2 flex flex-col justify-center">
                    {chartData.map((cat, i) => (
                        <div key={i} className="flex items-center gap-2">
                            <div className="text-[10px] font-bold text-white w-4 h-4 rounded-full flex items-center justify-center shrink-0"
                                style={{ backgroundColor: cat.color }}>
                                {i + 1}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-medium text-secondary-700 truncate">{cat.name}</span>
                                    <span className="text-[10px] text-secondary-400 ml-1 shrink-0">{cat.pct.toFixed(1)}%</span>
                                </div>
                                <div className="h-1 bg-secondary-100 rounded-full overflow-hidden mt-0.5">
                                    <div
                                        className="h-full rounded-full transition-all duration-500"
                                        style={{ width: `${cat.pct}%`, backgroundColor: cat.color }}
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default TopCategoriesChart
