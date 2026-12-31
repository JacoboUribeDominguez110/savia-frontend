import { useEffect, useMemo, useState } from 'react'
import { ArrowRightLeft, Receipt, X, Pencil, Check, CheckCircle2, MapPin, ChevronDown, Tag, Search } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { useQueryClient } from '@tanstack/react-query'

import Modal from '../../../../components/shared/modal/Modal'
import { useTransactions } from '../../hooks/useTransactions'
import { updateTransaction } from '../../api/transactions.api'
import { bumpTransactionsTick } from '../../../../store/slices/sharedSlice'
import { SPENDING_ANALYSIS_QUERY_KEY } from '../../hooks/useSpendingAnalysis'
import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'
import { useEvents } from '../../../events/hooks/useEvents'
import { addTransactionToEvent } from '../../../events/api/events.api'
import { useDebts } from '../../../debts/hooks/useDebts'
import type { TransferTarget } from '../../types/spending-analysis.types'
import type { TransactionPeriod } from '../../types/transactions.types'
import type { Transaction } from '../../types/transactions.types'
import type { RootState } from '../../../../store'

type FilterField = 'budget_id' | 'debt_id' | 'goal_id'

interface Props {
    title: string
    subtitle: string
    filterField?: FilterField
    filterId?: number | string
    filterOwedItems?: boolean
    filterInformalLoans?: boolean
    filterCostoFinanciero?: boolean
    filterSinCategoria?: boolean
    filterDiscrecional?: boolean
    filterDeudasCompromisos?: boolean
    filterCategoryName?: string
    period: TransactionPeriod
    availableTargets: TransferTarget[]
    onClose: () => void
}

const BudgetDrilldownModal = ({ title, subtitle, filterField, filterId, filterOwedItems, filterInformalLoans, filterCostoFinanciero, filterSinCategoria, filterDiscrecional, filterDeudasCompromisos, filterCategoryName, period, availableTargets, onClose }: Props) => {
    const { formatCurrency } = useUserPreferences()
    const dispatch = useDispatch()
    const queryClient = useQueryClient()
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const { transactions, isLoading } = useTransactions(period)
    const { owedItems } = useDebts()
    const { events } = useEvents()

    const informalLoanMap = useMemo(() => {
        const map = new Map<string, string>()
        for (const o of owedItems) {
            for (const txId of o.linked_transaction_ids ?? []) {
                map.set(txId, o.name)
            }
        }
        return map
    }, [owedItems])
    const [transferringId, setTransferringId] = useState<string | null>(null)
    const [transferring, setTransferring] = useState(false)
    const [linkingEventTxId, setLinkingEventTxId] = useState<string | null>(null)
    const [addingToEvent, setAddingToEvent] = useState(false)
    const [editingAliasId, setEditingAliasId] = useState<string | null>(null)
    const [aliasValue, setAliasValue] = useState('')
    const [savingAlias, setSavingAlias] = useState(false)
    const storageKey = filterOwedItems
        ? 'savia_reviewed_owed_items'
        : filterInformalLoans
            ? 'savia_reviewed_informal_loans'
            : `savia_reviewed_${filterField}_${filterId}`

    const [reviewedIds, setReviewedIds] = useState<Set<string>>(() => {
        try {
            const raw = sessionStorage.getItem(storageKey)
            return raw ? new Set<string>(JSON.parse(raw)) : new Set<string>()
        } catch { return new Set<string>() }
    })
    const [hideReviewed, setHideReviewed] = useState(() => {
        try { return sessionStorage.getItem(`${storageKey}_hide`) === '1' } catch { return false }
    })
    const [collapsedEvents, setCollapsedEvents] = useState<Set<string>>(new Set())
    const [searchQuery, setSearchQuery] = useState('')

    useEffect(() => {
        try {
            sessionStorage.setItem(storageKey, JSON.stringify([...reviewedIds]))
            sessionStorage.setItem(`${storageKey}_hide`, hideReviewed ? '1' : '0')
        } catch { /* noop */ }
    }, [reviewedIds, hideReviewed, storageKey])

    const toggleReviewed = (id: string) => setReviewedIds(prev => {
        const next = new Set(prev)
        if (next.has(id)) next.delete(id)
        else next.add(id)
        return next
    })

    const filtered = transactions.filter(t => {
        if (filterCostoFinanciero) return t.type === 'expense' && t.charge_type === 'charge' && t.debt_id !== null && !t.category_name && !t.goal_id
        if (filterSinCategoria) return t.type === 'expense' && !t.category_name && !t.goal_id && !t.debt_id
        if (filterDiscrecional) return t.type === 'expense' && t.goal_id !== null
        if (filterDeudasCompromisos) return t.type === 'expense' && t.debt_id !== null && t.charge_type !== 'charge'
        if (filterCategoryName) return t.type === 'expense' && t.category_name === filterCategoryName
        if (filterOwedItems) return t.owed_item_id !== null
        if (filterInformalLoans) return informalLoanMap.has(t.id)
        if (!filterField || filterId === undefined) return false
        const val = t[filterField]
        if (val === null || String(val) !== String(filterId)) return false
        if (filterField === 'debt_id' && t.charge_type === 'charge') return false
        return true
    })
    const afterHide = hideReviewed ? filtered.filter(t => !reviewedIds.has(t.id)) : filtered
    const q = searchQuery.trim().toLowerCase()
    const visible = q
        ? afterHide.filter(t => (t.display_name ?? t.name).toLowerCase().includes(q))
        : afterHide
    const total = filtered.reduce((s, t) => s + (t.value - (t.total_reimbursed ?? 0)), 0)
    const reviewedCount = reviewedIds.size

    type RenderItem =
        | { _type: 'tx'; tx: Transaction }
        | { _type: 'header'; name: string; eventId: string; txTotal: number }
    const withEvent = visible.filter(t => !!t.event_id)
    const eventedIds = new Set(withEvent.map(t => t.id))
    const withoutEvent = visible.filter(t => !t.event_id && !eventedIds.has(t.id))
    const eventGroupsMap = new Map<string, { name: string; txs: Transaction[] }>()
    const seenInEvent = new Set<string>()
    for (const tx of withEvent) {
        if (seenInEvent.has(tx.id)) continue
        seenInEvent.add(tx.id)
        if (!eventGroupsMap.has(tx.event_id!)) {
            eventGroupsMap.set(tx.event_id!, { name: tx.event_name!, txs: [] })
        }
        eventGroupsMap.get(tx.event_id!)!.txs.push(tx)
    }
    const toggleEvent = (eventId: string) => setCollapsedEvents(prev => {
        const next = new Set(prev)
        if (next.has(eventId)) next.delete(eventId)
        else next.add(eventId)
        return next
    })
    const renderItems: RenderItem[] = [
        ...withoutEvent.map(tx => ({ _type: 'tx' as const, tx })),
        ...[...eventGroupsMap.entries()].flatMap(([eventId, group]) => [
            { _type: 'header' as const, name: group.name, eventId, txTotal: group.txs.reduce((s, t) => s + (t.value - (t.total_reimbursed ?? 0)), 0) },
            ...(collapsedEvents.has(eventId) ? [] : group.txs.map(tx => ({ _type: 'tx' as const, tx }))),
        ]),
    ]

    const handleTransfer = async (tx: Transaction, target: TransferTarget) => {
        setTransferring(true)
        try {
            await updateTransaction(tx.id, {
                budget_id: target.type === 'budget' ? target.id : null,
                debt_id:   target.type === 'debt'   ? target.id : null,
                goal_id:   target.type === 'goal'   ? target.id : null,
            })
            dispatch(bumpTransactionsTick())
            queryClient.invalidateQueries({ queryKey: SPENDING_ANALYSIS_QUERY_KEY(userId, period) })
        } finally {
            setTransferring(false)
            setTransferringId(null)
        }
    }

    const handleAddToEvent = async (tx: Transaction, eventId: string) => {
        setAddingToEvent(true)
        try {
            await addTransactionToEvent(eventId, tx.id)
            dispatch(bumpTransactionsTick())
            queryClient.invalidateQueries({ queryKey: SPENDING_ANALYSIS_QUERY_KEY(userId, period) })
            queryClient.invalidateQueries({ queryKey: ['events', userId] })
        } finally {
            setAddingToEvent(false)
            setLinkingEventTxId(null)
        }
    }

    const handleSaveAlias = async (tx: Transaction) => {
        setSavingAlias(true)
        try {
            await updateTransaction(tx.id, { display_name: aliasValue.trim() || null })
            dispatch(bumpTransactionsTick())
            setEditingAliasId(null)
        } finally {
            setSavingAlias(false)
        }
    }

    const startEditAlias = (tx: Transaction) => {
        setEditingAliasId(tx.id)
        setAliasValue(tx.display_name ?? '')
    }

    const budgetTargets  = availableTargets.filter(t => t.type === 'budget' && !(filterField === 'budget_id' && filterId !== undefined && String(t.id) === String(filterId)))
    const debtTargets    = availableTargets.filter(t => t.type === 'debt'   && !(filterField === 'debt_id'   && filterId !== undefined && t.id === filterId))
    const goalTargets    = availableTargets.filter(t => t.type === 'goal'   && !(filterField === 'goal_id'   && filterId !== undefined && t.id === filterId))

    return (
        <Modal isOpen title={title} onClose={onClose} size="md">
            <div className="flex flex-col gap-4">

                <p className="text-xs text-secondary-500 dark:text-secondary-400 -mt-1">{subtitle}</p>

                <div className="relative">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400 pointer-events-none" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Filtrar por nombre..."
                        className="w-full pl-8 pr-3 py-1.5 text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-800 dark:text-secondary-200 placeholder-secondary-400 focus:outline-none focus:ring-1 focus:ring-primary-500"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300"
                        >
                            <X size={12} />
                        </button>
                    )}
                </div>

                {reviewedCount > 0 && (
                    <div className="flex items-center justify-between -mt-2">
                        <span className="text-xs text-secondary-400 dark:text-secondary-500 flex items-center gap-1">
                            <CheckCircle2 size={12} className="text-primary-500" />
                            {reviewedCount} revisada{reviewedCount !== 1 ? 's' : ''}
                        </span>
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setReviewedIds(new Set())}
                                className="text-xs text-secondary-400 dark:text-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-300 hover:underline"
                            >
                                Desmarcar todas
                            </button>
                            <button
                                type="button"
                                onClick={() => setHideReviewed(h => !h)}
                                className="text-xs text-primary-600 dark:text-primary-400 hover:underline"
                            >
                                {hideReviewed ? 'Mostrar todas' : 'Ocultar revisadas'}
                            </button>
                        </div>
                    </div>
                )}

                <div className="max-h-[55vh] overflow-y-auto space-y-2 pr-1">
                    {isLoading ? (
                        Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-secondary-100 dark:border-secondary-700 animate-pulse">
                                <div className="flex-1 space-y-1.5">
                                    <div className="h-3 bg-secondary-100 dark:bg-secondary-700 rounded w-3/4" />
                                    <div className="h-2.5 bg-secondary-100 dark:bg-secondary-700 rounded w-1/3" />
                                </div>
                                <div className="w-16 h-3 bg-secondary-100 dark:bg-secondary-700 rounded" />
                            </div>
                        ))
                    ) : filtered.length === 0 ? (
                        <div className="text-center py-10">
                            <Receipt size={32} className="mx-auto text-secondary-300 dark:text-secondary-600 mb-2" />
                            <p className="text-sm text-secondary-400 dark:text-secondary-500">
                                Sin transacciones en este período
                            </p>
                        </div>
                    ) : visible.length === 0 ? (
                        <div className="text-center py-10">
                            {q ? (
                                <>
                                    <Search size={32} className="mx-auto text-secondary-300 dark:text-secondary-600 mb-2" />
                                    <p className="text-sm text-secondary-400 dark:text-secondary-500">Sin resultados para "{searchQuery}"</p>
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 size={32} className="mx-auto text-primary-300 dark:text-primary-700 mb-2" />
                                    <p className="text-sm text-secondary-400 dark:text-secondary-500">Todas revisadas</p>
                                </>
                            )}
                        </div>
                    ) : (
                        renderItems.map((item) => {
                            if (item._type === 'header') {
                                const isCollapsed = collapsedEvents.has(item.eventId)
                                return (
                                <button
                                    key={`h-${item.eventId}`}
                                    type="button"
                                    onClick={() => toggleEvent(item.eventId)}
                                    className="flex items-center gap-2 px-1 py-1.5 mt-1 w-full hover:opacity-75 transition-opacity"
                                >
                                    <MapPin size={11} className="text-primary-500 shrink-0" />
                                    <span className="text-xs font-semibold text-primary-600 dark:text-primary-400 truncate flex-1 text-left">{item.name}</span>
                                    <span className="text-xs text-secondary-400 dark:text-secondary-500 shrink-0">{formatCurrency(item.txTotal)}</span>
                                    <ChevronDown size={11} className={`text-secondary-400 shrink-0 transition-transform duration-200 ${isCollapsed ? '-rotate-90' : ''}`} />
                                </button>
                            )}
                            const tx = item.tx
                            return (
                            <div key={tx.id} className="rounded-xl border border-secondary-100 dark:border-secondary-700 overflow-hidden">
                                <div className="flex items-center gap-3 p-3">
                                    <div className="flex-1 min-w-0">
                                        {editingAliasId === tx.id ? (
                                            <div className="flex items-center gap-1.5">
                                                <input
                                                    autoFocus
                                                    type="text"
                                                    value={aliasValue}
                                                    onChange={e => setAliasValue(e.target.value)}
                                                    onKeyDown={e => {
                                                        if (e.key === 'Enter') handleSaveAlias(tx)
                                                        if (e.key === 'Escape') setEditingAliasId(null)
                                                    }}
                                                    placeholder={tx.name}
                                                    className="flex-1 min-w-0 text-sm px-2 py-0.5 border border-primary-300 dark:border-primary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                                                />
                                                <button
                                                    onClick={() => handleSaveAlias(tx)}
                                                    disabled={savingAlias}
                                                    className="text-primary-500 hover:text-primary-700 disabled:opacity-40 shrink-0"
                                                >
                                                    <Check size={14} />
                                                </button>
                                                <button
                                                    onClick={() => setEditingAliasId(null)}
                                                    className="text-secondary-400 hover:text-secondary-600 shrink-0"
                                                >
                                                    <X size={14} />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-1 group/alias">
                                                <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">
                                                    {tx.display_name ?? tx.name}
                                                </p>
                                                <button
                                                    onClick={() => startEditAlias(tx)}
                                                    className="opacity-0 group-hover/alias:opacity-100 transition-opacity text-secondary-300 dark:text-secondary-600 hover:text-secondary-500 dark:hover:text-secondary-400 shrink-0"
                                                >
                                                    <Pencil size={11} />
                                                </button>
                                            </div>
                                        )}
                                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                                            <p className="text-xs text-secondary-400 dark:text-secondary-500">
                                                {tx.display_name && (
                                                    <span className="mr-1">{tx.name} ·</span>
                                                )}
                                                {new Date(tx.date.slice(0, 10) + 'T12:00:00').toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })}
                                            </p>
                                            {filterInformalLoans && informalLoanMap.has(tx.id) && (
                                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">
                                                    {informalLoanMap.get(tx.id)}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        {tx.total_reimbursed > 0 ? (
                                            <>
                                                <p className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                                                    {formatCurrency(tx.value - tx.total_reimbursed)}
                                                </p>
                                                <p className="text-[10px] text-secondary-400 dark:text-secondary-500 line-through">
                                                    {formatCurrency(tx.value)}
                                                </p>
                                            </>
                                        ) : (
                                            <p className="text-sm font-semibold text-secondary-800 dark:text-secondary-200">
                                                {formatCurrency(tx.value)}
                                            </p>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => toggleReviewed(tx.id)}
                                        className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors shrink-0"
                                        title={reviewedIds.has(tx.id) ? 'Marcar como no revisada' : 'Marcar como revisada'}
                                    >
                                        <CheckCircle2
                                            size={14}
                                            className={reviewedIds.has(tx.id)
                                                ? 'text-primary-500'
                                                : 'text-secondary-300 dark:text-secondary-600'
                                            }
                                        />
                                    </button>
                                    <button
                                        onClick={() => { setLinkingEventTxId(null); setTransferringId(transferringId === tx.id ? null : tx.id) }}
                                        className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors shrink-0"
                                        title="Mover a otro presupuesto, deuda u objetivo"
                                    >
                                        {transferringId === tx.id
                                            ? <X size={14} className="text-secondary-400" />
                                            : <ArrowRightLeft size={14} className="text-secondary-400" />
                                        }
                                    </button>
                                    <button
                                        onClick={() => { setTransferringId(null); setLinkingEventTxId(linkingEventTxId === tx.id ? null : tx.id) }}
                                        className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors shrink-0"
                                        title="Agregar a una salida"
                                    >
                                        {linkingEventTxId === tx.id
                                            ? <X size={14} className="text-secondary-400" />
                                            : <Tag size={14} className="text-secondary-400" />
                                        }
                                    </button>
                                </div>

                                {linkingEventTxId === tx.id && (
                                    <div className="border-t border-secondary-100 dark:border-secondary-700 p-3 bg-secondary-50 dark:bg-secondary-900/50">
                                        <p className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-2">Agregar a salida:</p>
                                        {events.length === 0 ? (
                                            <p className="text-xs text-secondary-400 dark:text-secondary-500">Sin salidas disponibles</p>
                                        ) : (
                                            <div className="flex flex-wrap gap-1.5">
                                                {events.map(e => (
                                                    <button
                                                        key={e.id}
                                                        disabled={addingToEvent}
                                                        onClick={() => handleAddToEvent(tx, e.id)}
                                                        className="text-xs px-2.5 py-1 rounded-full border border-secondary-200 dark:border-secondary-600 bg-white dark:bg-secondary-800 text-secondary-700 dark:text-secondary-200 hover:border-primary-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors disabled:opacity-50"
                                                    >
                                                        {e.name}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {transferringId === tx.id && (
                                    <div className="border-t border-secondary-100 dark:border-secondary-700 p-3 bg-secondary-50 dark:bg-secondary-900/50">
                                        <p className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-2">Mover a:</p>
                                        <div className="space-y-3">
                                            {budgetTargets.length > 0 && (
                                                <div>
                                                    <p className="text-[10px] uppercase tracking-wider text-secondary-400 dark:text-secondary-500 mb-1">Presupuestos</p>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {budgetTargets.map(t => (
                                                            <button
                                                                key={t.id}
                                                                disabled={transferring}
                                                                onClick={() => handleTransfer(tx, t)}
                                                                className="text-xs px-2.5 py-1 rounded-full border border-secondary-200 dark:border-secondary-600 bg-white dark:bg-secondary-800 text-secondary-700 dark:text-secondary-200 hover:border-primary-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors disabled:opacity-50"
                                                            >
                                                                {t.name}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            {debtTargets.length > 0 && (
                                                <div>
                                                    <p className="text-[10px] uppercase tracking-wider text-secondary-400 dark:text-secondary-500 mb-1">Deudas</p>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {debtTargets.map(t => (
                                                            <button
                                                                key={t.id}
                                                                disabled={transferring}
                                                                onClick={() => handleTransfer(tx, t)}
                                                                className="text-xs px-2.5 py-1 rounded-full border border-secondary-200 dark:border-secondary-600 bg-white dark:bg-secondary-800 text-secondary-700 dark:text-secondary-200 hover:border-orange-400 hover:text-orange-600 dark:hover:text-orange-400 transition-colors disabled:opacity-50"
                                                            >
                                                                {t.name}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            {goalTargets.length > 0 && (
                                                <div>
                                                    <p className="text-[10px] uppercase tracking-wider text-secondary-400 dark:text-secondary-500 mb-1">Objetivos</p>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {goalTargets.map(t => (
                                                            <button
                                                                key={t.id}
                                                                disabled={transferring}
                                                                onClick={() => handleTransfer(tx, t)}
                                                                className="text-xs px-2.5 py-1 rounded-full border border-secondary-200 dark:border-secondary-600 bg-white dark:bg-secondary-800 text-secondary-700 dark:text-secondary-200 hover:border-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors disabled:opacity-50"
                                                            >
                                                                {t.name}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )
                        })
                    )}
                </div>

                {!isLoading && filtered.length > 0 && (
                    <div className="flex items-center justify-between pt-2 border-t border-secondary-100 dark:border-secondary-700 text-sm">
                        <span className="text-secondary-500 dark:text-secondary-400">
                            {filtered.length} {filtered.length === 1 ? 'transacción' : 'transacciones'}
                        </span>
                        <span className="font-semibold text-secondary-800 dark:text-secondary-200">
                            {formatCurrency(total)}
                        </span>
                    </div>
                )}


            </div>
        </Modal>
    )
}

export default BudgetDrilldownModal
