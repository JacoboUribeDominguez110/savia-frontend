import { useState } from 'react'
import { ChevronLeft, ChevronRight, CreditCard } from 'lucide-react'

import { useMonthHeatmap } from '../hooks/useMonthHeatmap'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import DayTransactionsModal from './charts/DayTransactionsModal'

function compactAmount(amount: number): string {
    if (amount >= 1_000_000) return `${+(amount / 1_000_000).toFixed(1)}M`
    if (amount >= 1_000)     return `${+(amount / 1_000).toFixed(1)}k`
    return String(Math.round(amount))
}

function getDaysInMonth(year: number, month: number): number {
    return new Date(year, month, 0).getDate()
}

function getFirstDayOffset(year: number, month: number): number {
    // month is 1-based; getDay() returns 0=Sun..6=Sat, convert to Mon=0..Sun=6
    const day = new Date(year, month - 1, 1).getDay()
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

const SpendingHistory = () => {
    const today = new Date()
    const [year, setYear] = useState(today.getFullYear())
    const [month, setMonth] = useState(today.getMonth() + 1) // 1-based

    const [selectedDate, setSelectedDate] = useState<string | null>(null)

    const { days, total, maxAmount, isLoading } = useMonthHeatmap(year, month)
    const { formatCurrency, formatDate } = useUserPreferences()

    const daysInMonth = getDaysInMonth(year, month)
    const firstDayOffset = getFirstDayOffset(year, month)
    const numRows = Math.ceil((daysInMonth + firstDayOffset) / 7)
    const totalCells = numRows * 7

    const amountByDay: Record<number, number> = {}
    for (const item of days) {
        amountByDay[item.day] = item.amount
    }

    const isCurrentMonth = year === today.getFullYear() && month === today.getMonth() + 1

    const monthLabel = formatDate(new Date(year, month - 1, 1), { month: 'long', year: 'numeric' })

    const goToPrev = () => {
        if (month === 1) { setYear(y => y - 1); setMonth(12) }
        else { setMonth(m => m - 1) }
    }

    const goToNext = () => {
        if (isCurrentMonth) return
        if (month === 12) { setYear(y => y + 1); setMonth(1) }
        else { setMonth(m => m + 1) }
    }

    const toDateString = (dayNum: number) => {
        const m = String(month).padStart(2, '0')
        const d = String(dayNum).padStart(2, '0')
        return `${year}-${m}-${d}`
    }

    return (
        <div className="max-w-2xl mx-auto">
            <div className="bg-white dark:bg-secondary-800 rounded-2xl shadow-sm border border-secondary-100 dark:border-secondary-700 p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-xl font-semibold text-secondary-900 dark:text-white">Historial de gastos</h1>
                        <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-0.5 capitalize">
                            {monthLabel}
                            <span className="inline-flex items-center gap-0.5 ml-1.5 text-[10px] font-medium text-purple-500 dark:text-purple-400 cursor-default" title="Incluye gastos de TC cuando se importa el extracto">
                                <CreditCard size={9} />TC
                            </span>
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="text-right">
                            <p className="text-xs text-secondary-400 dark:text-secondary-500">Total del mes</p>
                            <p className="text-base font-semibold text-secondary-800 dark:text-secondary-200">{formatCurrency(total)}</p>
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={goToPrev}
                                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
                                title="Mes anterior"
                            >
                                <ChevronLeft size={18} className="text-secondary-500 dark:text-secondary-400" />
                            </button>
                            <button
                                onClick={goToNext}
                                disabled={isCurrentMonth}
                                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                                title="Mes siguiente"
                            >
                                <ChevronRight size={18} className="text-secondary-500 dark:text-secondary-400" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Day-of-week headers */}
                <div className="grid grid-cols-7 gap-1 text-center mb-2">
                    {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(d => (
                        <div key={d} className="text-xs font-medium text-secondary-400">{d}</div>
                    ))}
                </div>

                {/* Heatmap grid */}
                {isLoading ? (
                    <div
                        className="grid grid-cols-7 gap-1"
                        style={{ gridTemplateRows: `repeat(${numRows}, 3rem)` }}
                    >
                        {Array.from({ length: totalCells }).map((_, i) => (
                            <div key={i} className="bg-secondary-100 dark:bg-secondary-700 rounded-lg animate-pulse" />
                        ))}
                    </div>
                ) : (
                    <div
                        className="grid grid-cols-7 gap-1"
                        style={{ gridTemplateRows: `repeat(${numRows}, 3rem)` }}
                    >
                        {Array.from({ length: totalCells }).map((_, i) => {
                            const dayNum = i - firstDayOffset + 1
                            if (dayNum < 1 || dayNum > daysInMonth) {
                                return <div key={i} className="rounded-lg" />
                            }
                            const amount = amountByDay[dayNum] ?? 0
                            const bgClass = intensityColor(amount, maxAmount)
                            const textClass = intensityTextColor(amount, maxAmount)
                            const isToday = isCurrentMonth && dayNum === today.getDate()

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
                )}

                {/* Legend */}
                <div className="flex items-center gap-1.5 mt-4">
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
            </div>

            <DayTransactionsModal
                date={selectedDate}
                onClose={() => setSelectedDate(null)}
            />
        </div>
    )
}

export default SpendingHistory
