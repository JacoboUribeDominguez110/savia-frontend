import { useState, useEffect } from 'react'
import { ArrowDownLeft, Link, Calendar, Bookmark, Check, ChevronDown, MapPin } from 'lucide-react'

import { useIncomeSummary, INCOME_SUMMARY_QUERY_KEY } from '../hooks/useIncomeSummary'
import { setPendingReimbursement } from '../api/transactions.api'
import LinkIncomeModal from './LinkIncomeModal'
import SplitIncomeModal from './SplitIncomeModal'
import { useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import { generatePeriodOptions } from '../types/transactions.types'
import type { TransactionPeriod } from '../types/transactions.types'
import type { IncomeSummaryItem } from '../api/transactions.api'
import type { RootState } from '../../../store'
import { useEvents } from '../../events/hooks/useEvents'
import { addTransactionToEvent } from '../../events/api/events.api'

const PERIOD_KEY = 'savia_incomes_period'
const LINKED_COLLAPSED_KEY = 'savia_incomes_linked_collapsed'
const HIDE_SMALL_KEY = 'savia_incomes_hide_small'
const SMALL_THRESHOLD = 100

interface IncomeCardProps {
    item: IncomeSummaryItem
    formatCurrency: (v: number) => string
    onMarkAvailable?: (id: string) => void
    onMarkUsed?: (id: string) => void
    onAssign?: (item: IncomeSummaryItem) => void
    onSplit?: (item: IncomeSummaryItem) => void
    onLinkToOuting?: (item: IncomeSummaryItem) => void
}

const IncomeCard = ({ item, formatCurrency, onMarkAvailable, onMarkUsed, onAssign, onSplit, onLinkToOuting }: IncomeCardProps) => {
    const displayName = item.display_name ?? item.name
    const date = item.date.slice(0, 10)

    const iconBg = (item.is_reimbursement || item.linked_cobro_name)
        ? 'bg-blue-50 dark:bg-blue-900/20'
        : item.is_pending_reimbursement
            ? 'bg-amber-50 dark:bg-amber-900/20'
            : 'bg-green-50 dark:bg-green-900/20'

    const icon = (item.is_reimbursement || item.linked_cobro_name)
        ? <Link size={15} className="text-blue-500 dark:text-blue-400" />
        : item.is_pending_reimbursement
            ? <Bookmark size={15} className="text-amber-500 dark:text-amber-400" />
            : <ArrowDownLeft size={15} className="text-green-500 dark:text-green-400" />

    return (
        <div className="flex items-start gap-3 p-3.5 rounded-xl border border-secondary-100 dark:border-secondary-700 bg-white dark:bg-secondary-800">
            <div className={`mt-0.5 flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${iconBg}`}>
                {icon}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-secondary-900 dark:text-white truncate">{displayName}</p>
                    <span className="text-sm font-semibold text-green-600 dark:text-green-400 flex-shrink-0">
                        +{formatCurrency(item.value)}
                    </span>
                </div>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <span className="flex items-center gap-1 text-xs text-secondary-400 dark:text-secondary-500">
                        <Calendar size={11} />
                        {date}
                    </span>
                    {item.is_reimbursement && item.linked_expenses.length > 0 && (
                        <span className="text-xs text-blue-500 dark:text-blue-400 truncate">
                            reembolso de {item.linked_expenses.map(e => e.name).join(', ')}
                        </span>
                    )}
                    {item.linked_cobro_name && (
                        <span className="text-xs text-blue-500 dark:text-blue-400 truncate">
                            cobro · {item.linked_cobro_name}
                        </span>
                    )}
                </div>
                {(onMarkAvailable || onMarkUsed || onAssign || onSplit) && (
                    <div className="flex gap-2 mt-2 flex-wrap">
                        {onMarkAvailable && (
                            <button
                                onClick={() => onMarkAvailable(item.id)}
                                className="flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800 px-2 py-1 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
                            >
                                <Bookmark size={11} /> Marcar como reembolso
                            </button>
                        )}
                        {onMarkUsed && (
                            <button
                                onClick={() => onMarkUsed(item.id)}
                                className="flex items-center gap-1 text-xs font-medium text-green-600 dark:text-green-400 border border-green-200 dark:border-green-800 px-2 py-1 rounded-lg hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
                            >
                                <Check size={11} /> Marcar como utilizado
                            </button>
                        )}
                        {onAssign && (
                            <button
                                onClick={() => onAssign(item)}
                                className="flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 px-2 py-1 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                            >
                                <Link size={11} /> Asignar a gasto
                            </button>
                        )}
                        {onSplit && (
                            <button
                                onClick={() => onSplit(item)}
                                className="flex items-center gap-1 text-xs font-medium text-secondary-600 dark:text-secondary-400 border border-secondary-200 dark:border-secondary-600 px-2 py-1 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
                            >
                                Dividir
                            </button>
                        )}
                        {onLinkToOuting && (
                            <button
                                onClick={() => onLinkToOuting(item)}
                                className="flex items-center gap-1 text-xs font-medium text-violet-600 dark:text-violet-400 border border-violet-200 dark:border-violet-800 px-2 py-1 rounded-lg hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors"
                            >
                                <MapPin size={11} /> Vincular a salida
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

const IncomesTab = () => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const queryClient = useQueryClient()

    const [period, setPeriod] = useState<TransactionPeriod>(() => {
        const now = new Date()
        const fallback: TransactionPeriod = `month:${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
        try {
            const stored = sessionStorage.getItem(PERIOD_KEY) as TransactionPeriod
            const valid = generatePeriodOptions().map(o => o.value as string)
            return stored && valid.includes(stored) ? stored : fallback
        } catch { return fallback }
    })

    const handlePeriodChange = (p: TransactionPeriod) => {
        setPeriod(p)
        try { sessionStorage.setItem(PERIOD_KEY, p) } catch { /* noop */ }
    }

    const [hideSmall, setHideSmall] = useState(() => {
        try { return sessionStorage.getItem(HIDE_SMALL_KEY) === 'true' } catch { return false }
    })

    const toggleHideSmall = () => {
        setHideSmall(prev => {
            const next = !prev
            try { sessionStorage.setItem(HIDE_SMALL_KEY, String(next)) } catch { /* noop */ }
            return next
        })
    }

    const [linkedCollapsed, setLinkedCollapsed] = useState(() => {
        try {
            const stored = sessionStorage.getItem(LINKED_COLLAPSED_KEY)
            return stored !== null ? stored === 'true' : false
        } catch { return false }
    })

    const { linked, available, unlinked, isLoading } = useIncomeSummary(period)
    const { formatCurrency } = useUserPreferences()

    useEffect(() => {
        try {
            if (sessionStorage.getItem(LINKED_COLLAPSED_KEY) === null && linked.length > 3) {
                setLinkedCollapsed(true)
            }
        } catch { /* noop */ }
    }, [linked.length])

    const toggleLinkedCollapsed = () => {
        setLinkedCollapsed(prev => {
            const next = !prev
            try { sessionStorage.setItem(LINKED_COLLAPSED_KEY, String(next)) } catch { /* noop */ }
            return next
        })
    }

    const filter = (items: typeof linked) =>
        hideSmall ? items.filter(i => i.value >= SMALL_THRESHOLD) : items
    const visibleLinked   = filter(linked)
    const visibleAvailable = filter(available)
    const visibleUnlinked = filter(unlinked)

    const total = [...linked, ...available, ...unlinked].reduce((s, i) => s + i.value, 0)
    const reimbursedTotal = linked.reduce((s, i) => s + i.value, 0)

    const [assigningIncome, setAssigningIncome] = useState<IncomeSummaryItem | null>(null)
    const [splittingIncome, setSplittingIncome] = useState<IncomeSummaryItem | null>(null)
    const [linkingToOuting, setLinkingToOuting] = useState<IncomeSummaryItem | null>(null)
    const [linkingLoading, setLinkingLoading] = useState(false)

    const { events } = useEvents()

    const invalidate = () => queryClient.invalidateQueries({ queryKey: INCOME_SUMMARY_QUERY_KEY(userId, period) })

    const handleLinkToEvent = async (eventId: string) => {
        if (!linkingToOuting) return
        setLinkingLoading(true)
        try {
            await addTransactionToEvent(eventId, linkingToOuting.id)
            invalidate()
            setLinkingToOuting(null)
        } finally {
            setLinkingLoading(false)
        }
    }

    const handleMarkAvailable = async (id: string) => {
        await setPendingReimbursement(id, true)
        invalidate()
    }

    const handleMarkUsed = async (id: string) => {
        await setPendingReimbursement(id, false)
        invalidate()
    }

    return (
        <>
        <div className="space-y-6">
            {/* Selector de período + filtro */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                    <Calendar size={14} className="text-secondary-400" />
                    <select
                        value={period}
                        onChange={e => handlePeriodChange(e.target.value as TransactionPeriod)}
                        className="text-sm border border-secondary-200 dark:border-secondary-700 rounded-lg px-3 py-1.5 bg-white dark:bg-secondary-800 text-secondary-700 dark:text-secondary-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                        {generatePeriodOptions().map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                </div>
                <button
                    type="button"
                    onClick={toggleHideSmall}
                    className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border transition-colors ${hideSmall ? 'bg-primary-50 border-primary-300 text-primary-700 dark:bg-primary-900/20 dark:border-primary-700 dark:text-primary-400' : 'border-secondary-200 dark:border-secondary-600 text-secondary-500 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-700'}`}
                >
                    Ocultar &lt;$100
                </button>
            </div>

            {/* Resumen */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-100 dark:border-secondary-700 p-4">
                    <p className="text-xs text-secondary-500 dark:text-secondary-400 uppercase tracking-wide font-medium mb-1">Total ingresos</p>
                    <p className="text-xl font-bold text-green-600 dark:text-green-400">{isLoading ? '—' : formatCurrency(total)}</p>
                </div>
                <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-100 dark:border-secondary-700 p-4">
                    <p className="text-xs text-secondary-500 dark:text-secondary-400 uppercase tracking-wide font-medium mb-1">Reembolsos</p>
                    <p className="text-xl font-bold text-blue-600 dark:text-blue-400">{isLoading ? '—' : formatCurrency(reimbursedTotal)}</p>
                </div>
                <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-100 dark:border-secondary-700 p-4">
                    <p className="text-xs text-secondary-500 dark:text-secondary-400 uppercase tracking-wide font-medium mb-1">Registros</p>
                    <p className="text-xl font-bold text-secondary-900 dark:text-white">{isLoading ? '—' : linked.length + available.length + unlinked.length}</p>
                </div>
            </div>

            {isLoading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-16 bg-secondary-100 dark:bg-secondary-700 rounded-xl animate-pulse" />
                    ))}
                </div>
            ) : (
                <>
                    {/* Reembolsos asignados */}
                    {visibleLinked.length > 0 && (
                        <div>
                            <button
                                type="button"
                                onClick={toggleLinkedCollapsed}
                                className="w-full flex items-center justify-between mb-3 group"
                            >
                                <h3 className="text-sm font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide flex items-center gap-2">
                                    <Link size={13} />
                                    Reembolso / Cobro asignado ({visibleLinked.length})
                                </h3>
                                <ChevronDown
                                    size={15}
                                    className={`text-secondary-400 dark:text-secondary-500 transition-transform duration-200 ${linkedCollapsed ? '' : 'rotate-180'}`}
                                />
                            </button>
                            {!linkedCollapsed && (
                                <div className="space-y-2">
                                    {visibleLinked.map(item => (
                                        <IncomeCard key={item.id} item={item} formatCurrency={formatCurrency} />
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Reembolsos disponibles */}
                    {visibleAvailable.length > 0 && (
                        <div>
                            <h3 className="text-sm font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                                <Bookmark size={13} />
                                Reembolso disponible ({visibleAvailable.length})
                            </h3>
                            <p className="text-xs text-secondary-400 dark:text-secondary-500 mb-3">
                                Marcados como reembolso pero sin gasto asignado aún.
                            </p>
                            <div className="space-y-2">
                                {visibleAvailable.map(item => (
                                    <IncomeCard
                                        key={item.id}
                                        item={item}
                                        formatCurrency={formatCurrency}
                                        onMarkUsed={handleMarkUsed}
                                        onAssign={setAssigningIncome}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Sin asignar */}
                    {visibleUnlinked.length > 0 && (
                        <div>
                            <h3 className="text-sm font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                                <ArrowDownLeft size={13} />
                                Sin asignar ({visibleUnlinked.length})
                            </h3>
                            <div className="space-y-2">
                                {visibleUnlinked.map(item => (
                                    <IncomeCard
                                        key={item.id}
                                        item={item}
                                        formatCurrency={formatCurrency}
                                        onMarkAvailable={handleMarkAvailable}
                                        onAssign={setAssigningIncome}
                                        onSplit={setSplittingIncome}
                                        onLinkToOuting={setLinkingToOuting}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {visibleLinked.length === 0 && visibleAvailable.length === 0 && visibleUnlinked.length === 0 && (
                        <div className="text-center py-16 text-secondary-400 dark:text-secondary-500">
                            <ArrowDownLeft size={32} className="mx-auto mb-3 opacity-40" />
                            <p className="text-sm">No hay ingresos en este período</p>
                        </div>
                    )}
                </>
            )}
        </div>

        {assigningIncome && (
            <LinkIncomeModal
                income={assigningIncome}
                onClose={() => setAssigningIncome(null)}
                onSuccess={() => { setAssigningIncome(null); invalidate() }}
            />
        )}

        {splittingIncome && (
            <SplitIncomeModal
                income={splittingIncome}
                onClose={() => setSplittingIncome(null)}
                onSuccess={() => { setSplittingIncome(null); invalidate() }}
            />
        )}

        {linkingToOuting && (
            <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={() => setLinkingToOuting(null)}>
                <div
                    className="w-full max-w-sm bg-white dark:bg-secondary-800 rounded-2xl shadow-xl border border-secondary-100 dark:border-secondary-700 overflow-hidden"
                    onClick={e => e.stopPropagation()}
                >
                    <div className="p-4 border-b border-secondary-100 dark:border-secondary-700">
                        <div className="flex items-center gap-2">
                            <MapPin size={15} className="text-violet-500 dark:text-violet-400" />
                            <p className="text-sm font-semibold text-secondary-900 dark:text-white">Vincular a salida</p>
                        </div>
                        <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5 truncate">
                            {linkingToOuting.display_name ?? linkingToOuting.name}
                        </p>
                    </div>
                    <div className="p-3">
                        {events.length === 0 ? (
                            <p className="text-xs text-secondary-400 dark:text-secondary-500 py-2 text-center">Sin salidas disponibles</p>
                        ) : (
                            <div className="flex flex-wrap gap-1.5">
                                {events.map(e => (
                                    <button
                                        key={e.id}
                                        disabled={linkingLoading}
                                        onClick={() => handleLinkToEvent(e.id)}
                                        className="text-xs px-2.5 py-1 rounded-full border border-secondary-200 dark:border-secondary-600 bg-white dark:bg-secondary-800 text-secondary-700 dark:text-secondary-200 hover:border-violet-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors disabled:opacity-50"
                                    >
                                        {e.name}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )}
        </>
    )
}

export default IncomesTab
