import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    ResponsiveContainer,
    CartesianGrid,
} from 'recharts'
import { CreditCard } from 'lucide-react'

import { useChartData } from '../../hooks/useCharts'
import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'
import type { MonthlyTrendItem } from '../../../../types/charts.types'

interface MonthlyTrendChartProps {
    chartId: string
}

const MONTHS_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

function formatLabel(item: MonthlyTrendItem): string {
    return `${MONTHS_ES[item.month - 1]} ${String(item.year).slice(2)}`
}

const MonthlyTrendChart = ({ chartId }: MonthlyTrendChartProps) => {
    const { data, isLoading } = useChartData(chartId)
    const { formatCurrency } = useUserPreferences()

    const months = (data as MonthlyTrendItem[]).map(item => ({
        ...item,
        label: formatLabel(item),
        savings: Math.max(0, item.income - item.expenses),
    }))

    if (isLoading) {
        return (
            <div className="flex flex-col h-full">
                <div className="mb-6">
                    <div className="h-6 w-56 bg-secondary-100 rounded animate-pulse" />
                    <div className="h-4 w-40 bg-secondary-100 rounded animate-pulse mt-2" />
                </div>
                <div className="flex-1 bg-secondary-50 rounded-lg animate-pulse" />
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full">
            <div className="mb-6">
                <h2 className="text-xl font-semibold text-secondary-900 dark:text-white">Ingresos vs gastos</h2>
                <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1">
                    Últimos 12 meses
                    <span className="inline-flex items-center gap-0.5 ml-1.5 text-[10px] font-medium text-purple-500 dark:text-purple-400 cursor-default" title="Incluye gastos de TC cuando se importa el extracto">
                        <CreditCard size={9} />TC
                    </span>
                </p>
            </div>

            <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={months} margin={{ top: 4, right: 8, left: 8, bottom: 4 }}>
                        <defs>
                            <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.15} />
                                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="expensesGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#f97316" stopOpacity={0.15} />
                                <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis
                            dataKey="label"
                            tick={{ fontSize: 11, fill: '#94a3b8' }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            tickFormatter={(v) => formatCurrency(v as number)}
                            tick={{ fontSize: 10, fill: '#94a3b8' }}
                            tickLine={false}
                            axisLine={false}
                            width={80}
                        />
                        <Tooltip
                            formatter={(value, name) => [
                                formatCurrency(Number(value)),
                                name === 'income' ? 'Ingresos' : 'Gastos',
                            ]}
                            labelFormatter={(label) => `${label}`}
                            contentStyle={{
                                borderRadius: '0.75rem',
                                border: '1px solid #e2e8f0',
                                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                                fontSize: 12,
                            }}
                        />
                        <Legend
                            formatter={(value) => (
                                <span className="text-xs text-secondary-600">
                                    {value === 'income' ? 'Ingresos' : 'Gastos'}
                                </span>
                            )}
                        />
                        <Area
                            type="monotone"
                            dataKey="income"
                            stroke="#22c55e"
                            strokeWidth={2}
                            fill="url(#incomeGrad)"
                            dot={false}
                            activeDot={{ r: 4 }}
                        />
                        <Area
                            type="monotone"
                            dataKey="expenses"
                            stroke="#f97316"
                            strokeWidth={2}
                            fill="url(#expensesGrad)"
                            dot={false}
                            activeDot={{ r: 4 }}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}

export default MonthlyTrendChart
