import { useState } from 'react'
import { X, Plus, Trash2, CheckCircle2, ChevronRight, AlertCircle, Pencil, Archive, Link2, Unlink } from 'lucide-react'
import { useOutings } from '../hooks/useOutings'
import { useEvents } from '../../events/hooks/useEvents'
import { useTransactions } from '../../transactions/hooks/useTransactions'
import type { Outing, OutingItem } from '../types/outings.types'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'

interface Props {
    isOpen: boolean
    outing: Outing
    onClose: () => void
    onShowAll: () => void
}

interface ItemFormState {
    name: string
    estimated_value: string
    actual_value: string
}

const emptyForm = (): ItemFormState => ({ name: '', estimated_value: '', actual_value: '' })

const OutingDrawer = ({ isOpen, outing, onClose, onShowAll }: Props) => {
    const { addItem, updateItem, deleteItem, closeOuting, isClosing } = useOutings()
    const { createEvent } = useEvents()
    const { formatCurrency } = useUserPreferences()

    const [showAddForm, setShowAddForm] = useState(false)
    const [addForm, setAddForm] = useState<ItemFormState>(emptyForm())
    const [editingItemId, setEditingItemId] = useState<string | null>(null)
    const [editForm, setEditForm] = useState<ItemFormState>(emptyForm())
    const [confirmClose, setConfirmClose] = useState(false)
    const [saveAsEvent, setSaveAsEvent] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [linkingItemId, setLinkingItemId] = useState<string | null>(null)
    const [txSearch, setTxSearch] = useState('')
    const { transactions } = useTransactions(`month:${outing.date.slice(0, 7)}`)

    if (!isOpen) return null

    const totalEstimated = outing.items.reduce((s, i) => s + (i.estimated_value ?? 0), 0)
    const totalActual = outing.items.reduce((s, i) => s + (i.actual_value ?? 0), 0)
    const allFilled = outing.items.length > 0 && outing.items.every(i => i.actual_value !== null)
    const expenseTxs = transactions.filter(t => t.type === 'expense')
    const linkedTxIds = new Set(outing.items.map(i => i.transaction_id).filter((id): id is string => id !== null))

    const handleAddItem = async () => {
        if (!addForm.name.trim()) return
        setIsSaving(true)
        try {
            await addItem(outing.id, {
                name: addForm.name.trim(),
                estimated_value: addForm.estimated_value ? parseFloat(addForm.estimated_value) : null,
                actual_value: addForm.actual_value ? parseFloat(addForm.actual_value) : null,
            })
            setAddForm(emptyForm())
            setShowAddForm(false)
        } finally {
            setIsSaving(false)
        }
    }

    const startEdit = (item: OutingItem) => {
        setEditingItemId(item.id)
        setEditForm({
            name: item.name,
            estimated_value: item.estimated_value?.toString() ?? '',
            actual_value: item.actual_value?.toString() ?? '',
        })
    }

    const handleUpdateItem = async (item: OutingItem) => {
        setIsSaving(true)
        try {
            await updateItem(outing.id, item.id, {
                name: editForm.name.trim() || item.name,
                estimated_value: editForm.estimated_value ? parseFloat(editForm.estimated_value) : null,
                actual_value: editForm.actual_value ? parseFloat(editForm.actual_value) : null,
            })
            setEditingItemId(null)
        } finally {
            setIsSaving(false)
        }
    }

    const handleDeleteItem = async (itemId: string) => {
        await deleteItem(outing.id, itemId)
    }

    const handleLinkTransaction = async (item: OutingItem, txId: string, txValue: number) => {
        await updateItem(outing.id, item.id, {
            transaction_id: txId,
            actual_value: txValue,
            status: 'matched',
        })
        setLinkingItemId(null)
        setTxSearch('')
    }

    const handleUnlinkTransaction = async (item: OutingItem) => {
        await updateItem(outing.id, item.id, {
            transaction_id: null,
            status: 'draft',
        })
    }

    const handleClose = async () => {
        setIsSaving(true)
        try {
            await closeOuting(outing.id)
            if (saveAsEvent) {
                const matchedTxIds = outing.items
                    .map(i => i.transaction_id)
                    .filter((id): id is string => id !== null)
                await createEvent({
                    name: outing.name,
                    date: outing.date,
                    transaction_ids: matchedTxIds,
                })
            }
            setConfirmClose(false)
            onClose()
        } finally {
            setIsSaving(false)
        }
    }

    const dateLabel = new Date(outing.date + 'T00:00:00').toLocaleDateString('es-CO', {
        weekday: 'long', day: 'numeric', month: 'long',
    })

    return (
        <>
            <div
                className="fixed inset-0 bg-black/40 z-40 transition-opacity"
                onClick={onClose}
            />
            <div className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-secondary-900 rounded-t-2xl shadow-2xl max-h-[85vh] flex flex-col animate-slide-up">
                {/* Header */}
                <div className="flex items-start justify-between p-4 border-b border-secondary-100 dark:border-secondary-700 shrink-0">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300">
                                Abierta
                            </span>
                            <button
                                onClick={onShowAll}
                                className="text-xs text-secondary-400 hover:text-primary-500 transition-colors flex items-center gap-0.5"
                            >
                                Ver todas <ChevronRight size={11} />
                            </button>
                        </div>
                        <h2 className="text-base font-semibold text-secondary-900 dark:text-white mt-1 truncate">{outing.name}</h2>
                        <p className="text-xs text-secondary-500 dark:text-secondary-400 capitalize">{dateLabel}</p>
                    </div>
                    <button onClick={onClose} className="p-1.5 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-200 transition-colors ml-3">
                        <X size={18} />
                    </button>
                </div>

                {/* Summary bar */}
                {outing.items.length > 0 && (
                    <div className="flex gap-4 px-4 py-2.5 bg-secondary-50 dark:bg-secondary-800/50 border-b border-secondary-100 dark:border-secondary-700 shrink-0">
                        <div>
                            <p className="text-xs text-secondary-400">Estimado</p>
                            <p className="text-sm font-semibold text-secondary-700 dark:text-secondary-200">
                                {formatCurrency(totalEstimated)}
                            </p>
                        </div>
                        <div className="w-px bg-secondary-200 dark:bg-secondary-700" />
                        <div>
                            <p className="text-xs text-secondary-400">Real</p>
                            <p className={`text-sm font-semibold ${totalActual > totalEstimated && totalEstimated > 0 ? 'text-red-500' : 'text-secondary-700 dark:text-secondary-200'}`}>
                                {formatCurrency(totalActual)}
                            </p>
                        </div>
                        {totalEstimated > 0 && (
                            <>
                                <div className="w-px bg-secondary-200 dark:bg-secondary-700" />
                                <div>
                                    <p className="text-xs text-secondary-400">Diferencia</p>
                                    <p className={`text-sm font-semibold ${totalActual - totalEstimated > 0 ? 'text-red-500' : 'text-primary-600'}`}>
                                        {totalActual - totalEstimated > 0 ? '+' : ''}{formatCurrency(totalActual - totalEstimated)}
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* Items list */}
                <div className="flex-1 overflow-y-auto">
                    <div className="p-4 space-y-2">
                        {outing.items.length === 0 && !showAddForm && (
                            <p className="text-sm text-secondary-400 dark:text-secondary-500 text-center py-6">
                                Sin ítems todavía. Agrega lo que planeas gastar.
                            </p>
                        )}

                        {outing.items.map(item => (
                            <div key={item.id} className="border border-secondary-100 dark:border-secondary-700 rounded-xl overflow-hidden">
                                {editingItemId === item.id ? (
                                    <div className="p-3 space-y-2 bg-secondary-50 dark:bg-secondary-800">
                                        <input
                                            type="text"
                                            value={editForm.name}
                                            onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                                            className="w-full px-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-sm text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                                        />
                                        <div className="flex gap-2">
                                            <div className="flex-1">
                                                <label className="text-xs text-secondary-400 mb-1 block">Estimado</label>
                                                <input
                                                    type="number"
                                                    value={editForm.estimated_value}
                                                    onChange={e => setEditForm(f => ({ ...f, estimated_value: e.target.value }))}
                                                    placeholder="0"
                                                    className="w-full px-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-sm text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <label className="text-xs text-secondary-400 mb-1 block">Real</label>
                                                <input
                                                    type="number"
                                                    value={editForm.actual_value}
                                                    onChange={e => setEditForm(f => ({ ...f, actual_value: e.target.value }))}
                                                    placeholder="0"
                                                    className="w-full px-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-sm text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                                                />
                                            </div>
                                        </div>
                                        <div className="flex gap-2 justify-end">
                                            <button
                                                onClick={() => setEditingItemId(null)}
                                                className="px-3 py-1.5 text-xs text-secondary-600 dark:text-secondary-400 hover:text-secondary-800 transition-colors"
                                            >
                                                Cancelar
                                            </button>
                                            <button
                                                onClick={() => handleUpdateItem(item)}
                                                disabled={isSaving}
                                                className="px-4 py-1.5 bg-primary-500 text-white text-xs font-medium rounded-lg hover:bg-primary-600 disabled:opacity-50 transition-colors"
                                            >
                                                Guardar
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex items-center gap-3 p-3">
                                            <div className={`w-2 h-2 rounded-full shrink-0 ${item.actual_value !== null ? 'bg-primary-500' : 'bg-secondary-300 dark:bg-secondary-600'}`} />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">{item.name}</p>
                                                <div className="flex gap-3 mt-0.5">
                                                    {item.estimated_value !== null && (
                                                        <span className="text-xs text-secondary-400">
                                                            Est: {formatCurrency(item.estimated_value)}
                                                        </span>
                                                    )}
                                                    {item.actual_value !== null && (
                                                        <span className="text-xs text-primary-600 dark:text-primary-400 font-medium">
                                                            Real: {formatCurrency(item.actual_value)}
                                                        </span>
                                                    )}
                                                    {item.actual_value === null && item.estimated_value === null && (
                                                        <span className="text-xs text-secondary-400">Sin valor</span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 shrink-0">
                                                {item.transaction_id ? (
                                                    <button
                                                        onClick={() => handleUnlinkTransaction(item)}
                                                        title="Desvincular transacción"
                                                        className="p-1.5 text-primary-500 hover:text-red-500 transition-colors"
                                                    >
                                                        <Unlink size={13} />
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => { setTxSearch(''); setLinkingItemId(linkingItemId === item.id ? null : item.id) }}
                                                        title="Vincular transacción"
                                                        className={`p-1.5 transition-colors ${linkingItemId === item.id ? 'text-primary-500' : 'text-secondary-400 hover:text-primary-500'}`}
                                                    >
                                                        <Link2 size={13} />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => startEdit(item)}
                                                    className="p-1.5 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-200 transition-colors"
                                                >
                                                    <Pencil size={13} />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteItem(item.id)}
                                                    className="p-1.5 text-secondary-400 hover:text-red-500 transition-colors"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        </div>
                                        {linkingItemId === item.id && (
                                            <div className="border-t border-secondary-100 dark:border-secondary-700 p-3 bg-secondary-50 dark:bg-secondary-800/50">
                                                <p className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-2">Vincular transacción:</p>
                                                <input
                                                    type="text"
                                                    value={txSearch}
                                                    onChange={e => setTxSearch(e.target.value)}
                                                    placeholder="Buscar..."
                                                    autoFocus
                                                    className="w-full px-2.5 py-1.5 mb-2 border border-secondary-200 dark:border-secondary-600 rounded-lg text-xs bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white placeholder-secondary-400 focus:outline-none focus:ring-1 focus:ring-primary-500"
                                                />
                                                <div className="max-h-36 overflow-y-auto space-y-0.5">
                                                    {expenseTxs
                                                        .filter(t => !linkedTxIds.has(t.id))
                                                        .filter(t => !txSearch || (t.display_name ?? t.name).toLowerCase().includes(txSearch.toLowerCase()))
                                                        .slice(0, 15)
                                                        .map(t => (
                                                            <button
                                                                key={t.id}
                                                                onClick={() => handleLinkTransaction(item, t.id, t.value)}
                                                                className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors text-left"
                                                            >
                                                                <span className="text-xs text-secondary-700 dark:text-secondary-300 truncate">
                                                                    {t.display_name ?? t.name}
                                                                </span>
                                                                <div className="flex items-center gap-1.5 shrink-0">
                                                                    <span className="text-xs text-secondary-400">
                                                                        {new Date(t.date.slice(0, 10) + 'T12:00:00').toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })}
                                                                    </span>
                                                                    <span className="text-xs font-semibold text-secondary-700 dark:text-secondary-200">
                                                                        {formatCurrency(t.value)}
                                                                    </span>
                                                                </div>
                                                            </button>
                                                        ))
                                                    }
                                                    {expenseTxs.filter(t => !linkedTxIds.has(t.id)).length === 0 && (
                                                        <p className="text-xs text-secondary-400 text-center py-2">Sin transacciones este mes</p>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        ))}

                        {/* Add item form */}
                        {showAddForm && (
                            <div className="border-2 border-dashed border-primary-200 dark:border-primary-700/50 rounded-xl p-3 space-y-2 bg-primary-50/50 dark:bg-primary-900/10">
                                <input
                                    type="text"
                                    value={addForm.name}
                                    onChange={e => setAddForm(f => ({ ...f, name: e.target.value }))}
                                    placeholder="¿Qué vas a gastar?"
                                    autoFocus
                                    className="w-full px-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-sm text-secondary-900 dark:text-white placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                                />
                                <div className="flex gap-2">
                                    <div className="flex-1">
                                        <label className="text-xs text-secondary-400 mb-1 block">Estimado</label>
                                        <input
                                            type="number"
                                            value={addForm.estimated_value}
                                            onChange={e => setAddForm(f => ({ ...f, estimated_value: e.target.value }))}
                                            placeholder="0"
                                            className="w-full px-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-sm text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <label className="text-xs text-secondary-400 mb-1 block">Real</label>
                                        <input
                                            type="number"
                                            value={addForm.actual_value}
                                            onChange={e => setAddForm(f => ({ ...f, actual_value: e.target.value }))}
                                            placeholder="0"
                                            className="w-full px-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-sm text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                                        />
                                    </div>
                                </div>
                                <div className="flex gap-2 justify-end">
                                    <button
                                        onClick={() => { setShowAddForm(false); setAddForm(emptyForm()) }}
                                        className="px-3 py-1.5 text-xs text-secondary-600 dark:text-secondary-400 hover:text-secondary-800 transition-colors"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        onClick={handleAddItem}
                                        disabled={isSaving || !addForm.name.trim()}
                                        className="px-4 py-1.5 bg-primary-500 text-white text-xs font-medium rounded-lg hover:bg-primary-600 disabled:opacity-50 transition-colors"
                                    >
                                        Agregar
                                    </button>
                                </div>
                            </div>
                        )}

                        {!showAddForm && (
                            <button
                                onClick={() => setShowAddForm(true)}
                                className="w-full flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-secondary-200 dark:border-secondary-700 rounded-xl text-sm text-secondary-500 dark:text-secondary-400 hover:border-primary-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                            >
                                <Plus size={15} />
                                Agregar ítem
                            </button>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-secondary-100 dark:border-secondary-700 shrink-0 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                    {!confirmClose ? (
                        <button
                            onClick={() => setConfirmClose(true)}
                            disabled={outing.items.length === 0}
                            className="w-full flex items-center justify-center gap-2 py-3 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 active:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                            <CheckCircle2 size={16} />
                            Cerrar salida
                        </button>
                    ) : (
                        <div className="space-y-3">
                            {!allFilled && (
                                <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50 rounded-xl">
                                    <AlertCircle size={15} className="text-amber-500 shrink-0 mt-0.5" />
                                    <p className="text-xs text-amber-700 dark:text-amber-400">
                                        Algunos ítems no tienen valor real. ¿Seguro quieres cerrar?
                                    </p>
                                </div>
                            )}
                            <button
                                type="button"
                                onClick={() => setSaveAsEvent(v => !v)}
                                className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-colors ${saveAsEvent ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/20' : 'border-secondary-200 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-800'}`}
                            >
                                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${saveAsEvent ? 'bg-primary-500 border-primary-500' : 'border-secondary-300 dark:border-secondary-600'}`}>
                                    {saveAsEvent && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                                </div>
                                <Archive size={14} className={saveAsEvent ? 'text-primary-600 dark:text-primary-400' : 'text-secondary-400'} />
                                <span className="text-xs font-medium text-secondary-700 dark:text-secondary-300">Guardar en historial de salidas</span>
                            </button>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setConfirmClose(false)}
                                    className="flex-1 py-2.5 border border-secondary-200 dark:border-secondary-600 text-secondary-700 dark:text-secondary-300 font-medium rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-sm"
                                >
                                    Volver
                                </button>
                                <button
                                    onClick={handleClose}
                                    disabled={isClosing || isSaving}
                                    className="flex-1 py-2.5 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 disabled:opacity-50 transition-colors text-sm"
                                >
                                    {isClosing ? 'Cerrando...' : 'Sí, cerrar'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}

export default OutingDrawer
