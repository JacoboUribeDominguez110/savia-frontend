import { useState } from 'react'
import { X, TrendingDown, TrendingUp, Trash2, Plus, Check, Pencil } from 'lucide-react'
import { useEvents } from '../hooks/useEvents'
import { useTransactions } from '../../transactions/hooks/useTransactions'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import type { EventWithTransactions } from '../types/events.types'

interface Props {
    event: EventWithTransactions
    allEvents: EventWithTransactions[]
    onClose: () => void
}

const EventDetailModal = ({ event, allEvents, onClose }: Props) => {
    const { addTransaction, removeTransaction, updateEvent } = useEvents()
    const { transactions } = useTransactions()
    const { formatCurrency } = useUserPreferences()

    const [showPicker, setShowPicker] = useState(false)
    const [pendingIds, setPendingIds] = useState<Set<string>>(new Set())
    const [isAdding, setIsAdding] = useState(false)
    const [editingDate, setEditingDate] = useState(false)
    const [dateValue, setDateValue] = useState(event.date)

    const dateLabel = new Date(event.date + 'T00:00:00').toLocaleDateString('es-CO', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    })

    const handleDateSave = async (newDate: string) => {
        if (newDate && newDate !== event.date) {
            await updateEvent(event.id, { date: newDate })
        }
        setEditingDate(false)
    }

    const similar = allEvents
        .filter(e => e.id !== event.id && e.name.toLowerCase().trim() === event.name.toLowerCase().trim())
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 1)[0]

    const diff = similar ? event.total - similar.total : null
    const diffPct = similar && similar.total > 0 ? ((diff! / similar.total) * 100) : null

    const existingIds = new Set(event.transactions.map(t => t.id))
    const eventMs = new Date(event.date + 'T12:00:00').getTime()
    const available = [...transactions]
        .filter(t => !existingIds.has(t.id))
        .sort((a, b) => {
            const aMs = new Date(a.date.slice(0, 10) + 'T12:00:00').getTime()
            const bMs = new Date(b.date.slice(0, 10) + 'T12:00:00').getTime()
            return Math.abs(aMs - eventMs) - Math.abs(bMs - eventMs)
        })

    const netTotal = event.transactions.reduce((sum, tx) => {
        if (tx.type !== 'expense') return sum
        return sum + (tx.value - (tx.total_reimbursed ?? 0))
    }, 0)
    const hasReimbursements = event.transactions.some(tx => (tx.total_reimbursed ?? 0) > 0)

    const togglePending = (id: string) => {
        setPendingIds(prev => {
            const next = new Set(prev)
            if (next.has(id)) next.delete(id); else next.add(id)
            return next
        })
    }

    const handleAddSelected = async () => {
        if (pendingIds.size === 0) return
        setIsAdding(true)
        try {
            for (const txId of pendingIds) {
                await addTransaction(event.id, txId)
            }
            setPendingIds(new Set())
            setShowPicker(false)
        } finally {
            setIsAdding(false)
        }
    }

    return (
        <>
            <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />
            <div className="fixed inset-x-4 top-16 bottom-4 z-50 bg-white dark:bg-secondary-900 rounded-2xl shadow-2xl flex flex-col max-w-lg mx-auto overflow-hidden">
                {/* Header */}
                <div className="flex items-start justify-between p-4 border-b border-secondary-100 dark:border-secondary-700 shrink-0">
                    <div className="flex-1 min-w-0">
                        <h2 className="text-base font-semibold text-secondary-900 dark:text-white truncate">{event.name}</h2>
                        {editingDate ? (
                            <input
                                type="date"
                                value={dateValue}
                                autoFocus
                                onChange={e => setDateValue(e.target.value)}
                                onBlur={e => handleDateSave(e.target.value)}
                                onKeyDown={e => { if (e.key === 'Enter') handleDateSave(dateValue); if (e.key === 'Escape') setEditingDate(false) }}
                                className="mt-0.5 text-xs border border-primary-400 rounded-lg px-2 py-0.5 bg-white dark:bg-secondary-700 text-secondary-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                            />
                        ) : (
                            <button
                                onClick={() => { setDateValue(event.date); setEditingDate(true) }}
                                className="flex items-center gap-1 mt-0.5 group"
                            >
                                <span className="text-xs text-secondary-500 dark:text-secondary-400 capitalize">{dateLabel}</span>
                                <Pencil size={10} className="text-secondary-300 dark:text-secondary-600 group-hover:text-primary-500 transition-colors" />
                            </button>
                        )}
                    </div>
                    <button onClick={onClose} className="p-1.5 ml-3 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-200 transition-colors shrink-0">
                        <X size={18} />
                    </button>
                </div>

                {/* Total */}
                <div className="px-4 py-3 bg-secondary-50 dark:bg-secondary-800/50 border-b border-secondary-100 dark:border-secondary-700 shrink-0">
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-secondary-500 dark:text-secondary-400">
                            {hasReimbursements ? 'Total bruto' : 'Total gastado'}
                        </span>
                        <span className="text-lg font-bold text-secondary-900 dark:text-white">{formatCurrency(event.total)}</span>
                    </div>
                    {hasReimbursements && (
                        <div className="flex items-center justify-between mt-1">
                            <span className="text-xs text-primary-600 dark:text-primary-400">Neto (con reembolsos)</span>
                            <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">{formatCurrency(netTotal)}</span>
                        </div>
                    )}

                    {similar && diff !== null && diffPct !== null && (
                        <div className={`flex items-center gap-1.5 mt-2 text-xs font-medium ${diff > 0 ? 'text-red-500 dark:text-red-400' : 'text-primary-600 dark:text-primary-400'}`}>
                            {diff > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                            <span>
                                {diff > 0 ? '+' : ''}{formatCurrency(diff)} vs {new Date(similar.date + 'T00:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })} ({diff > 0 ? '+' : ''}{Math.round(diffPct)}%)
                            </span>
                        </div>
                    )}
                </div>

                {showPicker ? (
                    /* Transaction picker */
                    <div className="flex flex-col flex-1 overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-3 border-b border-secondary-100 dark:border-secondary-700 shrink-0">
                            <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200">
                                Selecciona transacciones
                            </p>
                            <button
                                onClick={() => { setShowPicker(false); setPendingIds(new Set()) }}
                                className="text-xs text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors"
                            >
                                Cancelar
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-2">
                            {available.length === 0 && (
                                <p className="text-sm text-secondary-400 dark:text-secondary-500 text-center py-6">
                                    No hay transacciones disponibles para agregar.
                                </p>
                            )}
                            {available.map(tx => {
                                const checked = pendingIds.has(tx.id)
                                return (
                                    <button
                                        key={tx.id}
                                        onClick={() => togglePending(tx.id)}
                                        className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-colors ${
                                            checked
                                                ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/20'
                                                : 'border-secondary-100 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-800'
                                        }`}
                                    >
                                        <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                                            checked ? 'bg-primary-500 border-primary-500' : 'border-secondary-300 dark:border-secondary-600'
                                        }`}>
                                            {checked && <Check size={10} className="text-white" strokeWidth={3} />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">
                                                {tx.display_name ?? tx.name}
                                            </p>
                                            <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">
                                                {new Date(tx.date.slice(0, 10) + 'T12:00:00').toLocaleDateString('es-CO')}
                                            </p>
                                        </div>
                                        <span className={`text-sm font-semibold shrink-0 ${tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-secondary-700 dark:text-secondary-200'}`}>
                                            {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.value)}
                                        </span>
                                    </button>
                                )
                            })}
                        </div>

                        <div className="p-4 border-t border-secondary-100 dark:border-secondary-700 shrink-0">
                            <button
                                onClick={handleAddSelected}
                                disabled={pendingIds.size === 0 || isAdding}
                                className="w-full py-3 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 disabled:opacity-50 transition-colors text-sm"
                            >
                                {isAdding ? 'Agregando...' : `Agregar${pendingIds.size > 0 ? ` (${pendingIds.size})` : ''}`}
                            </button>
                        </div>
                    </div>
                ) : (
                    /* Transactions list */
                    <>
                        <div className="flex-1 overflow-y-auto p-4 space-y-2">
                            <div className="flex items-center justify-between mb-3">
                                <p className="text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wider">
                                    {event.transactions.length} transacción{event.transactions.length !== 1 ? 'es' : ''}
                                </p>
                                <button
                                    onClick={() => setShowPicker(true)}
                                    className="flex items-center gap-1 text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                                >
                                    <Plus size={13} />
                                    Agregar
                                </button>
                            </div>
                            {event.transactions.map(tx => (
                                <div key={tx.id} className="flex items-center gap-3 p-3 border border-secondary-100 dark:border-secondary-700 rounded-xl">
                                    <div className={`p-1.5 rounded-lg shrink-0 ${tx.type === 'income'
                                        ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
                                        : 'bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400'
                                    }`}>
                                        {tx.type === 'income' ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">
                                            {tx.display_name ?? tx.name}
                                        </p>
                                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                                            {tx.budget_name && (
                                                <span className="text-xs text-secondary-500 dark:text-secondary-400">{tx.budget_name}</span>
                                            )}
                                            <span className="text-xs text-secondary-300 dark:text-secondary-600">
                                                {new Date(tx.date.slice(0, 10) + 'T12:00:00').toLocaleDateString('es-CO')}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 shrink-0">
                                        <div className="flex flex-col items-end">
                                            {tx.type === 'expense' && tx.total_reimbursed > 0 ? (
                                                <>
                                                    <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                                                        -{formatCurrency(tx.value - tx.total_reimbursed)}
                                                    </span>
                                                    <span className="text-[10px] text-secondary-400 dark:text-secondary-500 line-through">
                                                        {formatCurrency(tx.value)}
                                                    </span>
                                                </>
                                            ) : (
                                                <span className={`text-sm font-semibold ${tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-secondary-700 dark:text-secondary-200'}`}>
                                                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.value)}
                                                </span>
                                            )}
                                        </div>
                                        <button
                                            onClick={() => removeTransaction(event.id, tx.id)}
                                            className="p-1 ml-1 text-secondary-300 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                                            title="Quitar de esta salida"
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {event.transactions.length === 0 && (
                                <div className="text-center py-8">
                                    <p className="text-sm text-secondary-400 dark:text-secondary-500">Sin transacciones en esta salida.</p>
                                    <button
                                        onClick={() => setShowPicker(true)}
                                        className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
                                    >
                                        <Plus size={14} />
                                        Agregar transacciones
                                    </button>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </>
    )
}

export default EventDetailModal
