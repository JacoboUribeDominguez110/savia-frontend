import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts'

import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import type { FinancialTrendChartData } from '../types/dashboard.types'

const monthAbbr = (month: number) =>
    new Intl.DateTimeFormat('es-CO', { month: 'short' }).format(new Date(2000, month - 1))

interface FinancialTrendChartProps {
    data: FinancialTrendChartData
    isLoading: boolean
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string }[]; label?: string }) => {
    const { formatCurrency } = useUserPreferences()
    if (!active || !payload?.length) return null

    return (
        <div className="bg-secondary-900 border border-secondary-700 rounded-xl shadow-lg p-3 text-xs">
            <p className="font-semibold text-white/70 mb-2">{label}</p>
            {payload.map((entry) => (
                <p key={entry.name} className="flex items-center gap-2 mb-1">
                    <span
                        className="inline-block w-2 h-2 rounded-full"
                        style={{ backgroundColor: entry.name === 'income' ? '#22c55e' : '#d946ef' }}
                    />
                    <span className="text-white/50">{entry.name === 'income' ? 'Ingresos' : 'Gastos'}:</span>
                    <span className="font-medium text-white">{formatCurrency(entry.value)}</span>
                </p>
            ))}
        </div>
    )
}

const FinancialTrendChart = ({ data, isLoading }: FinancialTrendChartProps) => {
    if (isLoading) {
        return (
            <div className="bg-secondary-900 rounded-xl shadow-sm p-6 space-y-4">
                <div className="h-3 w-36 bg-secondary-700 rounded animate-pulse" />
                <div className="h-52 bg-secondary-800 rounded animate-pulse" />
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
    const trendColor = trendUp ? 'text-accent-400' : 'text-primary-400'
    const trendLabel = trendUp ? 'aumentando' : 'mejorando'

    return (
        <div className="bg-secondary-900 rounded-xl shadow-sm p-6 h-full flex flex-col">
            <div className="flex items-start justify-between mb-1">
                <div>
                    <p className="text-xs font-semibold text-white/40 uppercase tracking-wide">Tendencia Financiera</p>
                    <p className="text-xs text-white/40 mt-0.5">
                        Gastos <span className={`font-medium ${trendColor}`}>{trendLabel}</span> este mes · Tasa de ahorro{' '}
                        <span className="font-medium text-white/60">{savingsRate}%</span>
                    </p>
                </div>
                <div className="flex items-center gap-4 text-xs text-white/40">
                    <span className="flex items-center gap-1.5">
                        <span className="inline-block w-3 h-0.5 bg-primary-400 rounded" />
                        Ingresos
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="inline-block w-3 h-0.5 bg-accent-400 rounded" />
                        Gastos
                    </span>
                </div>
            </div>

            <div className="flex-1 mt-5 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <XAxis
                            dataKey="label"
                            tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)' }}
                            axisLine={false}
                            tickLine={false}
                            dy={6}
                        />
                        <YAxis
                            tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.35)' }}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(v) => `$${(v / 1_000_000).toFixed(1)}M`}
                            width={48}
                        />
                        <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }} />
                        <Line
                            type="monotone"
                            dataKey="income"
                            stroke="#4ade80"
                            strokeWidth={2.5}
                            dot={{ r: 4, fill: '#4ade80', strokeWidth: 0 }}
                            activeDot={{ r: 6, fill: '#4ade80', strokeWidth: 2, stroke: '#1e293b' }}
                        />
                        <Line
                            type="monotone"
                            dataKey="expenses"
                            stroke="#e879f9"
                            strokeWidth={2.5}
                            dot={{ r: 4, fill: '#e879f9', strokeWidth: 0 }}
                            activeDot={{ r: 6, fill: '#e879f9', strokeWidth: 2, stroke: '#1e293b' }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}

export default FinancialTrendChart
