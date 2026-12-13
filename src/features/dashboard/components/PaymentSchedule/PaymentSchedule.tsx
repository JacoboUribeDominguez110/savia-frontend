import { useState } from 'react'
import { AlertCircle, RefreshCw, ChevronRight, ChevronDown, Calendar } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { useExpenses } from '../../../expenses/hooks/useExpenses'
import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'

import type { PaymentItem } from './PaymentCard'

const sortByDueDate = (payments: PaymentItem[]): PaymentItem[] =>
    [...payments].sort((a, b) => {
        if (a.dueDate === null) return 1
        if (b.dueDate === null) return -1
        return a.dueDate - b.dueDate
    })

const PaymentSchedule = () => {
    const { scheduledExpenses, variableExpenses } = useExpenses()
    const { formatCurrency, formatDate } = useUserPreferences()

    const today = new Date()
    const day = today.getDate()
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
    const isFirstHalf = day < 15

    const monthName = formatDate(today, { month: 'long' })
    const nextMonthName = formatDate(new Date(today.getFullYear(), today.getMonth() + 1, 1), { month: 'long' })

    const currentLabel = isFirstHalf
        ? `1–15 de ${monthName}`
        : `15–${daysInMonth} de ${monthName}`
    const nextLabel = isFirstHalf
        ? `15–${daysInMonth} de ${monthName}`
        : `1–15 de ${nextMonthName}`

    const daysTotal = isFirstHalf ? 14 : daysInMonth - 14
    const daysRemaining = isFirstHalf ? 15 - day : daysInMonth - day + 1
    const elapsedPct = Math.min(Math.round(((daysTotal - daysRemaining) / daysTotal) * 100), 100)

    // Build payment items
    const firstHalf: PaymentItem[] = []
    const secondHalf: PaymentItem[] = []

    scheduledExpenses.forEach(expense => {
        const item: PaymentItem = {
            id: expense.id,
            name: expense.name,
            amount: parseFloat((parseFloat(expense.amount) / 2).toFixed(2)),
            dueDate: expense.due_day,
            type: !expense.due_day ? 'recurring' : 'scheduled',
            isCurrentMonth: true,
            category: expense.expense_type_name,
        }
        if (!item.dueDate || item.dueDate < 15) firstHalf.push(item)
        if (!item.dueDate || item.dueDate >= 15) secondHalf.push(item)
    })

    variableExpenses.forEach(expense => {
        const item: PaymentItem = {
            id: expense.id,
            name: expense.name,
            amount: parseFloat((parseFloat(expense.unit_value) / 2).toFixed(2)),
            dueDate: expense.expense_date ? new Date(expense.expense_date).getDate() : null,
            type: !expense.expense_date ? 'recurring' : 'variable',
            isCurrentMonth: true,
            category: expense.category_name ?? undefined,
        }
        if (!item.dueDate || item.dueDate < 15) firstHalf.push(item)
        if (!item.dueDate || item.dueDate >= 15) secondHalf.push(item)
    })

    const current = sortByDueDate(isFirstHalf ? firstHalf : secondHalf)
    const next = isFirstHalf ? secondHalf : firstHalf

    const totalCurrent = current.reduce((s, p) => s + p.amount, 0)
    const totalNext = next.reduce((s, p) => s + p.amount, 0)

    const pastCount = current.filter(p => p.type === 'variable' && p.dueDate !== null && p.dueDate < day).length
    const nextDue = current.find(p => p.type === 'variable' && p.dueDate !== null && p.dueDate >= day)
    const daysUntilNext = nextDue?.dueDate != null ? nextDue.dueDate - day : null
    const isUrgent = daysRemaining <= 3
    const [openSection, setOpenSection] = useState<'current' | 'next'>('current')
    const navigate = useNavigate()

    const toggleSection = (section: 'current' | 'next') =>
        setOpenSection(prev => prev === section ? 'current' : section)

    return (
        <div className="space-y-3">
            <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">
                Calendario de Pagos
            </p>

            {/* Current period — main card */}
            <div className="bg-secondary-900 rounded-xl shadow-sm overflow-hidden">

                {/* Header */}
                <div className="flex items-start justify-between px-5 py-4 border-b border-white/10">
                    <div>
                        <p className="text-xs font-semibold text-white/40 uppercase tracking-wide">Quincena actual</p>
                        <p className="text-sm text-white/70 mt-0.5">{currentLabel}</p>
                    </div>
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${isUrgent
                        ? 'bg-red-500/20 text-red-300'
                        : 'bg-white/10 text-white/50'
                        }`}>
                        {daysRemaining === 1 ? 'Último día' : `${daysRemaining} días restantes`}
                    </span>
                </div>

                {/* Amount + progress */}
                <div className="px-5 py-4 border-b border-white/10">
                    <p className="text-2xl font-bold text-white">{formatCurrency(totalCurrent)}</p>
                    <p className="text-xs text-white/40 mt-0.5 mb-3">
                        {current.length} pago{current.length !== 1 ? 's' : ''} estimados
                        {pastCount > 0 && (
                            <span className="text-white/30"> · {pastCount} ya vencido{pastCount !== 1 ? 's' : ''}</span>
                        )}
                    </p>
                    <div className="flex items-center justify-between text-xs text-white/40 mb-1.5">
                        <span>Período transcurrido</span>
                        <span>{elapsedPct}%</span>
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-700 ${elapsedPct >= 85 ? 'bg-red-400' : elapsedPct >= 60 ? 'bg-amber-400' : 'bg-primary-400'
                                }`}
                            style={{ width: `${elapsedPct}%` }}
                        />
                    </div>
                </div>

                {/* Next due alert */}
                {nextDue && daysUntilNext !== null && daysUntilNext <= 3 && (
                    <div className="flex items-center gap-2 px-5 py-2.5 bg-amber-500/15 border-b border-amber-400/20">
                        <AlertCircle size={12} className="text-amber-400 shrink-0" />
                        <p className="text-xs text-amber-300">
                            <span className="font-semibold">{nextDue.name}</span>
                            {' '}vence{' '}
                            {daysUntilNext === 0 ? 'hoy' : `en ${daysUntilNext} día${daysUntilNext > 1 ? 's' : ''}`}
                            {' · '}{formatCurrency(nextDue.amount)}
                        </p>
                    </div>
                )}

                {/* Payment rows toggle */}
                <button
                    onClick={() => toggleSection('current')}
                    className="w-full flex items-center justify-between px-5 py-2.5 border-t border-white/10 hover:bg-white/5 transition-colors"
                >
                    <span className="text-xs text-white/40">
                        {current.length} pago{current.length !== 1 ? 's' : ''}
                    </span>
                    <ChevronDown
                        size={13}
                        className={`text-white/30 transition-transform duration-200 ${openSection === 'current' ? '' : '-rotate-90'}`}
                    />
                </button>

                {openSection === 'current' && (current.length === 0 ? (
                    <p className="text-sm text-white/30 text-center py-8">Sin pagos para esta quincena</p>
                ) : (
                    <div className="bg-white dark:bg-secondary-800 rounded-b-xl grid grid-cols-1 lg:grid-cols-2">
                        {current.map(p => {
                            const isRecurring = p.type === 'recurring'
                            const isScheduled = p.type === 'scheduled'
                            const isVariable = p.type === 'variable'
                            const isPast = isVariable && p.dueDate !== null && p.dueDate < day
                            const isToday = isVariable && p.dueDate === day

                            return (
                                <button
                                    key={`${p.type}-${p.id}`}
                                    onClick={() => navigate('/expenses')}
                                    className={`w-full flex items-center gap-3 px-5 py-3 border-b border-secondary-50 dark:border-secondary-700 transition-opacity hover:bg-secondary-50 dark:hover:bg-secondary-700/50 text-left ${isPast ? 'opacity-35' : ''}`}
                                >
                                    {/* Status indicator */}
                                    <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                        isRecurring ? 'bg-secondary-300'
                                        : isScheduled ? 'bg-primary-300'
                                        : isToday ? 'bg-amber-400'
                                        : isPast ? 'bg-secondary-200'
                                        : 'bg-accent-300'
                                    }`} />

                                    {/* Day badge */}
                                    <div className="w-7 shrink-0 text-center">
                                        {isRecurring
                                            ? <RefreshCw size={11} className="mx-auto text-secondary-300" />
                                            : isScheduled
                                                ? <span className="text-xs font-semibold text-primary-400">{p.dueDate}</span>
                                                : <span className={`text-xs font-semibold ${isToday ? 'text-amber-500' : 'text-secondary-400'}`}>
                                                    {p.dueDate}
                                                </span>
                                        }
                                    </div>

                                    {/* Name + category */}
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">{p.name}</p>
                                        {p.category && (
                                            <p className="text-xs text-secondary-400 dark:text-secondary-500 truncate">{p.category}</p>
                                        )}
                                    </div>

                                    {/* Amount + today label */}
                                    <div className="text-right shrink-0">
                                        <p className="text-sm font-semibold text-secondary-800 dark:text-secondary-200">
                                            {formatCurrency(p.amount)}
                                        </p>
                                        {isToday && (
                                            <span className="text-xs font-medium text-amber-500">Hoy</span>
                                        )}
                                    </div>
                                </button>
                            )
                        })}
                    </div>
                ))}
            </div>

            {/* Next period — expandable */}
            <div className="bg-secondary-900 rounded-xl shadow-sm overflow-hidden">
                <button
                    onClick={() => toggleSection('next')}
                    className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-white/5 transition-colors"
                >
                    <div className="flex items-center gap-3">
                        <Calendar size={14} className="text-white/30 shrink-0" />
                        <div className="text-left">
                            <p className="text-xs font-semibold text-white/40 uppercase tracking-wide">Próxima quincena</p>
                            <p className="text-xs text-white/30 mt-0.5">
                                {nextLabel} · {next.length} pago{next.length !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-white/60">{formatCurrency(totalNext)}</p>
                        <ChevronRight
                            size={13}
                            className={`text-white/30 transition-transform duration-200 ${openSection === 'next' ? 'rotate-90' : ''}`}
                        />
                    </div>
                </button>

                {openSection === 'next' && (
                    <div className="bg-white dark:bg-secondary-800 rounded-b-xl border-t border-secondary-100 dark:border-secondary-700 grid grid-cols-1 lg:grid-cols-2">
                        {sortByDueDate(next).map(p => (
                            <div key={`next-${p.type}-${p.id}`} className="flex items-center gap-3 px-5 py-3 border-b border-secondary-50 dark:border-secondary-700">
                                <div className="w-1.5 h-1.5 rounded-full shrink-0 bg-secondary-200 dark:bg-secondary-600" />
                                <div className="w-7 shrink-0 text-center">
                                    {p.dueDate === null
                                        ? <RefreshCw size={11} className="mx-auto text-secondary-300 dark:text-secondary-500" />
                                        : <span className="text-xs font-semibold text-secondary-400 dark:text-secondary-500">{p.dueDate}</span>
                                    }
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-secondary-600 dark:text-secondary-300 truncate">{p.name}</p>
                                    {p.category && (
                                        <p className="text-xs text-secondary-400 dark:text-secondary-500 truncate">{p.category}</p>
                                    )}
                                </div>
                                <p className="text-sm font-semibold text-secondary-500 dark:text-secondary-400 shrink-0">
                                    {formatCurrency(p.amount)}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default PaymentSchedule
