import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

import { useUserPreferences } from '../../profile/context/UserPreferencesContext'

import type { MonthlySpendingCardData } from '../types/dashboard.types'

interface MonthlySpendingCardProps {
    data: MonthlySpendingCardData | null
    isLoading: boolean
}

const MonthlySpendingCard = ({ data, isLoading }: MonthlySpendingCardProps) => {
    const { formatCurrency } = useUserPreferences()
    if (isLoading) {
        return (
            <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-6 space-y-4">
                <div className="h-4 w-32 bg-secondary-100 dark:bg-secondary-700 rounded animate-pulse" />
                <div className="h-8 w-48 bg-secondary-100 dark:bg-secondary-700 rounded animate-pulse" />
                <div className="h-32 bg-secondary-100 dark:bg-secondary-700 rounded animate-pulse" />
            </div>
        )
    }

    if (!data) {
        return (
            <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-6">
                <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-3">Gasto del mes</p>
                <p className="text-sm text-secondary-400 text-center py-8">Sin datos disponibles</p>
            </div>
        )
    }

    const { total, previousTotal, topCategory, categories } = data

    const pctChange = previousTotal > 0
        ? ((total - previousTotal) / previousTotal) * 100
        : 0
    const isUp = pctChange > 0
    const isFlat = pctChange === 0

    const chartData = categories.map(c => ({
        name: c.name?.length > 10 ? c.name.slice(0, 10) + '…' : c.name,
        amount: c.amount,
        color: c.color,
    }))

    return (
        <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-6">
            <div className="flex items-start justify-between mb-1">
                <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">Gasto del mes</p>
                <span className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${isFlat
                        ? 'bg-secondary-100 text-secondary-500'
                        : isUp
                            ? 'bg-red-50 text-red-600'
                            : 'bg-emerald-50 text-emerald-600'
                    }`}>
                    {isFlat
                        ? <Minus size={11} />
                        : isUp
                            ? <TrendingUp size={11} />
                            : <TrendingDown size={11} />
                    }
                    {isFlat ? 'Sin cambio' : `${Math.abs(pctChange).toFixed(0)}% vs mes anterior`}
                </span>
            </div>

            <p className="text-3xl font-bold text-secondary-900 dark:text-white mb-1">{formatCurrency(total)}</p>

            {topCategory && (
                <p className="text-xs text-secondary-400 dark:text-secondary-500 mb-5">
                    Mayor gasto en <span className="font-medium text-secondary-600 dark:text-secondary-300">{topCategory}</span>
                </p>
            )}

            <div className="h-36">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} barSize={20} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                        <XAxis
                            dataKey="name"
                            tick={{ fontSize: 10, fill: '#94a3b8' }}
                            axisLine={false}
                            tickLine={false}
                            dy={6}
                        />
                        <YAxis hide />
                        <Tooltip
                            cursor={{ fill: '#f1f5f9' }}
                            formatter={(value) => [formatCurrency(Number(value)), 'Gasto']}
                            contentStyle={{
                                fontSize: 12,
                                borderRadius: 8,
                                border: '1px solid #e2e8f0',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                            }}
                        />
                        <Bar
                            dataKey="amount"
                            radius={[4, 4, 0, 0]}
                            fill="#22c55e"
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}

export default MonthlySpendingCard
