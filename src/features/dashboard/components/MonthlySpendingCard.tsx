import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import { resolveColor } from '../../transactions/utils/spending-analysis.utils'

import type { MonthlySpendingCardData } from '../types/dashboard.types'

interface MonthlySpendingCardProps {
    data: MonthlySpendingCardData | null
    isLoading: boolean
}

const MonthlySpendingCard = ({ data, isLoading }: MonthlySpendingCardProps) => {
    const { formatCurrency } = useUserPreferences()
    const navigate = useNavigate()
    const [showRest, setShowRest] = useState(false)

    const handlePieClick = (entry: { name: string }) => {
        try {
            sessionStorage.setItem('savia_tx_filter', JSON.stringify({ type: 'category', id: entry.name }))
        } catch { /* noop */ }
        navigate('/transactions')
    }
    if (isLoading) {
        return (
            <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-6 space-y-4">
                <div className="h-4 w-32 bg-secondary-100 dark:bg-secondary-700 rounded animate-pulse" />
                <div className="h-8 w-48 bg-secondary-100 dark:bg-secondary-700 rounded animate-pulse" />
                <div className="h-48 bg-secondary-100 dark:bg-secondary-700 rounded animate-pulse" />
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

    const pieData = categories.filter(c => c.amount > 0).map((c, i) => {
        const name = c.name ?? 'Sin categoría'
        const color = name === 'Sin categoría' ? '#94a3b8' : resolveColor(c.color, i)
        return { name, value: c.amount, color }
    })

    return (
        <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-6 h-full">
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
                <p className="text-xs text-secondary-400 dark:text-secondary-500 mb-3">
                    Mayor gasto en <span className="font-medium text-secondary-600 dark:text-secondary-300">{topCategory}</span>
                </p>
            )}

            {pieData.length > 0 ? (
                <>
                    <div className="h-[200px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={40}
                                    outerRadius={70}
                                    paddingAngle={2}
                                    onClick={handlePieClick}
                                    style={{ cursor: 'pointer' }}
                                >
                                    {pieData.map((entry, i) => (
                                        <Cell key={i} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value) => [formatCurrency(Number(value)), 'Gasto']}
                                    contentStyle={{
                                        fontSize: 12,
                                        borderRadius: 8,
                                        border: '1px solid #e2e8f0',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="mt-2 space-y-1">
                        {(showRest ? pieData : pieData.slice(0, 4)).map((entry, i) => (
                            <div
                                key={i}
                                className="flex items-center justify-between gap-2 cursor-pointer hover:opacity-70 transition-opacity"
                                onClick={() => handlePieClick({ name: entry.name })}
                            >
                                <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                                    <span className="text-xs text-secondary-500 dark:text-secondary-400 truncate">{entry.name}</span>
                                </div>
                                <span className="text-xs font-medium text-secondary-700 dark:text-secondary-300 shrink-0">
                                    {formatCurrency(entry.value)}
                                </span>
                            </div>
                        ))}
                        {pieData.length > 4 && (
                            <button
                                onClick={() => setShowRest(v => !v)}
                                className="text-xs text-primary-500 hover:text-primary-600 dark:text-primary-400 pt-0.5 cursor-pointer"
                            >
                                {showRest ? 'Ver menos' : `+${pieData.length - 4} más`}
                            </button>
                        )}
                    </div>
                </>
            ) : (
                <p className="text-sm text-secondary-400 text-center py-6">Sin datos de categorías</p>
            )}
        </div>
    )
}

export default MonthlySpendingCard
