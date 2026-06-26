import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts'

import { formatCurrency } from '../utils/dashboard.helpers'
import type { FinancialTrendChartData } from '../types/dashboard.types'

const monthAbbr = (month: number) =>
    new Intl.DateTimeFormat('es-ES', { month: 'short' }).format(new Date(2000, month - 1))

interface FinancialTrendChartProps {
    data: FinancialTrendChartData
    isLoading: boolean
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string }[]; label?: string }) => {
    if (!active || !payload?.length) return null

    return (
        <div className="bg-white border border-secondary-200 rounded-xl shadow-md p-3 text-xs">
            <p className="font-semibold text-secondary-700 mb-2">{label}</p>
            {payload.map((entry) => (
                <p key={entry.name} className="flex items-center gap-2 mb-1">
                    <span
                        className="inline-block w-2 h-2 rounded-full"
                        style={{ backgroundColor: entry.name === 'income' ? '#22c55e' : '#d946ef' }}
                    />
                    <span className="text-secondary-500">{entry.name === 'income' ? 'Ingresos' : 'Gastos'}:</span>
                    <span className="font-medium text-secondary-800">{formatCurrency(entry.value)}</span>
                </p>
            ))}
        </div>
    )
}

const FinancialTrendChart = ({ data, isLoading }: FinancialTrendChartProps) => {
    if (isLoading) {
        return (
            <div className="bg-white rounded-xl border border-secondary-200 shadow-sm p-6 space-y-4">
                <div className="h-3 w-36 bg-secondary-100 rounded animate-pulse" />
                <div className="h-52 bg-secondary-100 rounded animate-pulse" />
            </div>
        )
    }

    if (!data.length) return null

    const chartData = data.map(p => ({
        label: monthAbbr(p.month),
        income: p.income,
        expenses: p.expenses,
    }))

    const last = data[data.length - 1]
    const prev = data[data.length - 2]
    const savingsRate = last.income > 0
        ? (((last.income - last.expenses) / last.income) * 100).toFixed(0)
        : '0'
    const trendUp = prev && last.expenses > prev.expenses
    const trendColor = trendUp ? 'text-accent-600' : 'text-primary-600'
    const trendLabel = trendUp ? 'aumentando' : 'mejorando'

    return (
        <div className="bg-white rounded-xl border border-secondary-200 shadow-sm p-6">
            <div className="flex items-start justify-between mb-1">
                <div>
                    <p className="text-xs font-semibold text-secondary-500 uppercase tracking-wide">Tendencia Financiera</p>
                    <p className="text-xs text-secondary-400 mt-0.5">
                        Gastos <span className={`font-medium ${trendColor}`}>{trendLabel}</span> este mes · Tasa de ahorro{' '}
                        <span className="font-medium text-secondary-600">{savingsRate}%</span>
                    </p>
                </div>
                <div className="flex items-center gap-4 text-xs text-secondary-500">
                    <span className="flex items-center gap-1.5">
                        <span className="inline-block w-3 h-0.5 bg-primary-500 rounded" />
                        Ingresos
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="inline-block w-3 h-0.5 bg-accent-500 rounded" />
                        Gastos
                    </span>
                </div>
            </div>

            <div className="h-52 mt-5">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis
                            dataKey="label"
                            tick={{ fontSize: 11, fill: '#94a3b8' }}
                            axisLine={false}
                            tickLine={false}
                            dy={6}
                        />
                        <YAxis
                            tick={{ fontSize: 10, fill: '#94a3b8' }}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(v) => `$${(v / 1_000_000).toFixed(1)}M`}
                            width={48}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Line
                            type="monotone"
                            dataKey="income"
                            stroke="#22c55e"
                            strokeWidth={2.5}
                            dot={{ r: 4, fill: '#22c55e', strokeWidth: 0 }}
                            activeDot={{ r: 6, fill: '#22c55e', strokeWidth: 2, stroke: '#fff' }}
                        />
                        <Line
                            type="monotone"
                            dataKey="expenses"
                            stroke="#d946ef"
                            strokeWidth={2.5}
                            dot={{ r: 4, fill: '#d946ef', strokeWidth: 0 }}
                            activeDot={{ r: 6, fill: '#d946ef', strokeWidth: 2, stroke: '#fff' }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}

export default FinancialTrendChart
