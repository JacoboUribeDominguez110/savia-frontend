import { useState } from 'react'
import { Link } from 'react-router-dom'
import { History, CreditCard } from 'lucide-react'

import { useChartData } from '../../hooks/useCharts'
import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'
import DayTransactionsModal from './DayTransactionsModal'
import type { DailyHeatmapItem } from '../../../../types/charts.types'

interface DailyHeatmapChartProps {
    chartId: string
}

function compactAmount(amount: number): string {
    if (amount >= 1_000_000) return `${+(amount / 1_000_000).toFixed(1)}M`
    if (amount >= 1_000)     return `${+(amount / 1_000).toFixed(1)}k`
    return String(Math.round(amount))
}

function getDaysInCurrentMonth(): number {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
}

function getFirstDayOfWeek(): number {
    const now = new Date()
    // 0=Sun..6=Sat, convert to Mon=0..Sun=6
    const day = new Date(now.getFullYear(), now.getMonth(), 1).getDay()
    return (day + 6) % 7
}

function intensityColor(amount: number, max: number): string {
    if (amount === 0 || max === 0) return 'bg-secondary-100 dark:bg-secondary-700'
    const ratio = amount / max
    if (ratio < 0.2) return 'bg-primary-100 dark:bg-primary-900'
    if (ratio < 0.4) return 'bg-primary-200 dark:bg-primary-800'
    if (ratio < 0.6) return 'bg-amber-200 dark:bg-amber-700'
    if (ratio < 0.8) return 'bg-orange-300 dark:bg-orange-600'
    return 'bg-red-400 dark:bg-red-600'
}

function intensityTextColor(amount: number, max: number): string {
    if (amount === 0 || max === 0) return 'text-secondary-400 dark:text-secondary-500'
    const ratio = amount / max
    if (ratio < 0.6) return 'text-secondary-700 dark:text-secondary-200'
    return 'text-white'
}

const DailyHeatmapChart = ({ chartId }: DailyHeatmapChartProps) => {
    const { data, details, isLoading } = useChartData(chartId)
    const { formatCurrency, formatDate } = useUserPreferences()
    const [selectedDate, setSelectedDate] = useState<string | null>(null)

    const days = data as DailyHeatmapItem[]
    const total = (details.total as number) ?? 0
    const maxAmount = (details.max_amount as number) ?? 0

    const daysInMonth = getDaysInCurrentMonth()
    const firstDayOffset = getFirstDayOfWeek()
    const numRows = Math.ceil((daysInMonth + firstDayOffset) / 7)
    const totalCells = numRows * 7

    const amountByDay: Record<number, number> = {}
    for (const item of days) {
        amountByDay[item.day] = item.amount
    }

    const now = new Date()
    const monthLabel = formatDate(now, { month: 'long', year: 'numeric' })

    const toDateString = (dayNum: number) => {
        const y = now.getFullYear()
        const m = String(now.getMonth() + 1).padStart(2, '0')
        const d = String(dayNum).padStart(2, '0')
        return `${y}-${m}-${d}`
    }

    if (isLoading) {
        return (
            <div className="flex flex-col h-full">
                <div className="mb-6">
                    <div className="h-6 w-56 bg-secondary-100 rounded animate-pulse" />
                    <div className="h-4 w-40 bg-secondary-100 rounded animate-pulse mt-2" />
                </div>
                <div className="flex-1 min-h-0">
                    <div className="grid grid-cols-7 gap-1 h-full" style={{ gridTemplateRows: 'repeat(5, 1fr)' }}>
                        {Array.from({ length: 35 }).map((_, i) => (
                            <div key={i} className="bg-secondary-100 rounded animate-pulse" />
                        ))}
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full">
            <div className="mb-4 flex items-start justify-between">
                <div>
                    <h2 className="text-xl font-semibold text-secondary-900 dark:text-white">Heatmap de gastos</h2>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1 capitalize">
                        {monthLabel}
                        <span className="inline-flex items-center gap-0.5 ml-1.5 text-[10px] font-medium text-purple-500 dark:text-purple-400 cursor-default" title="Incluye gastos de TC cuando se importa el extracto">
                            <CreditCard size={9} />TC
                        </span>
                    </p>
                    <Link
                        to="/history"
                        className="inline-flex items-center gap-1 text-xs text-primary-600 dark:text-primary-400 hover:underline mt-1"
                    >
                        <History size={12} />
                        Ver historial
                    </Link>
                </div>
                <div className="text-right">
                    <p className="text-xs text-secondary-500 dark:text-secondary-400">Total del mes</p>
                    <p className="text-base font-semibold text-secondary-800 dark:text-secondary-200">{formatCurrency(total)}</p>
                </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center mb-2">
                {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(d => (
                    <div key={d} className="text-xs font-medium text-secondary-400">{d}</div>
                ))}
            </div>

            <div className="flex-1 min-h-0">
                <div
                    className="grid grid-cols-7 gap-1 h-full"
                    style={{ gridTemplateRows: `repeat(${numRows}, 1fr)` }}
                >
                    {Array.from({ length: totalCells }).map((_, i) => {
                        const dayNum = i - firstDayOffset + 1
                        if (dayNum < 1 || dayNum > daysInMonth) {
                            return <div key={i} className="rounded-lg" />
                        }
                        const amount = amountByDay[dayNum] ?? 0
                        const bgClass = intensityColor(amount, maxAmount)
                        const textClass = intensityTextColor(amount, maxAmount)
                        const isToday = dayNum === now.getDate()

                        return (
                            <button
                                key={i}
                                type="button"
                                title={amount > 0 ? `Día ${dayNum}: ${formatCurrency(amount)}` : `Día ${dayNum}: sin gastos`}
                                onClick={() => setSelectedDate(toDateString(dayNum))}
                                className={`rounded-lg flex flex-col items-center justify-center cursor-pointer transition-opacity hover:opacity-75 active:scale-95 ${bgClass} ${isToday ? 'ring-2 ring-primary-500 ring-offset-1' : ''}`}
                            >
                                <span className={`text-xs font-medium ${textClass}`}>{dayNum}</span>
                                {amount > 0 && (
                                    <span className={`text-[9px] font-medium ${textClass} leading-none mt-0.5`}>
                                        {compactAmount(amount)}
                                    </span>
                                )}
                            </button>
                        )
                    })}
                </div>
            </div>

            <div className="flex items-center gap-1.5 mt-3">
                <span className="text-xs text-secondary-400 dark:text-secondary-500">Menos</span>
                {[
                    'bg-secondary-100 dark:bg-secondary-700',
                    'bg-primary-100 dark:bg-primary-900',
                    'bg-primary-200 dark:bg-primary-800',
                    'bg-amber-200 dark:bg-amber-700',
                    'bg-orange-300 dark:bg-orange-600',
                    'bg-red-400 dark:bg-red-600',
                ].map((cls, i) => (
                    <div key={i} className={`w-4 h-4 rounded ${cls}`} />
                ))}
                <span className="text-xs text-secondary-400 dark:text-secondary-500">Más</span>
            </div>

            <DayTransactionsModal
                date={selectedDate}
                onClose={() => setSelectedDate(null)}
            />
        </div>
    )
}

export default DailyHeatmapChart
