import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import { X, Check, ArrowDownRight, ArrowUpRight, Loader2, Plus } from 'lucide-react'
import type { OwedItem } from '../types/debts.types'
import { useOwedItemTransactions } from '../hooks/useOwedItemTransactions'
import { formatCOP, formatDate } from '../helpers/debts.helpers'
import { linkTransactionToOwedItem } from '../api/debts.api'
import { fetchIncomeSummary } from '../../transactions/api/transactions.api'
import type { IncomeSummaryItem } from '../../transactions/api/transactions.api'
import type { RootState } from '../../../store'

interface OwedItemDetailModalProps {
    item: OwedItem
    onClose: () => void
    onMarkPaid: (id: string) => void
}

const OwedItemDetailModal = ({ item, onClose, onMarkPaid }: OwedItemDetailModalProps) => {
    const { detail, isLoading } = useOwedItemTransactions(item.id)
    const isPaid = item.status === 'paid'
    const queryClient = useQueryClient()
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const [showPaymentPicker, setShowPaymentPicker] = useState(false)
    const [pickerIncomes, setPickerIncomes] = useState<IncomeSummaryItem[]>([])
    const [pickerLoading, setPickerLoading] = useState(false)
    const [linkingId, setLinkingId] = useState<string | null>(null)
    const [pickerSearch, setPickerSearch] = useState('')

    const handleMarkPaid = () => {
        onMarkPaid(item.id)
        onClose()
    }

    const handleOpenPicker = async () => {
        setPickerLoading(true)
        setPickerSearch('')
        try {
            const res = await fetchIncomeSummary(userId)
            const all = [
                ...(res.data?.linked ?? []),
                ...(res.data?.available ?? []),
                ...(res.data?.unlinked ?? []),
            ]
            const alreadyLinked = new Set(detail?.payments.map(p => p.transaction_id) ?? [])
            setPickerIncomes(all.filter(i => !alreadyLinked.has(i.id)))
            setShowPaymentPicker(true)
        } finally {
            setPickerLoading(false)
        }
    }

    const handleLinkIncome = async (incomeId: string) => {
        setLinkingId(incomeId)
        try {
            await linkTransactionToOwedItem(item.id, incomeId)
            await queryClient.invalidateQueries({ queryKey: ['owed-item-transactions', item.id] })
            setShowPaymentPicker(false)
        } finally {
            setLinkingId(null)
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="absolute inset-0 bg-black/40" onClick={onClose} />
            <div className="relative w-full sm:max-w-md bg-white dark:bg-secondary-800 rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">

                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-secondary-100 dark:border-secondary-700 shrink-0">
                    <div className="min-w-0 flex-1 mr-3">
                        <h2 className="text-base font-semibold text-secondary-900 dark:text-white truncate">{item.name}</h2>
                        <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">
                            {item.direction === 'lent' ? 'Préstamo dado' : 'Préstamo recibido'} · {formatCOP(item.amount)}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors shrink-0"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Body */}
                <div className="overflow-y-auto flex-1 p-5 space-y-5">
                    {isLoading && (
                        <div className="flex justify-center py-8">
                            <Loader2 size={20} className="animate-spin text-secondary-400" />
                        </div>
                    )}

                    {!isLoading && detail && (
                        <>
                            {/* Origin transaction */}
                            <div>
                                <p className="text-xs font-semibold text-secondary-400 dark:text-secondary-500 uppercase tracking-wide mb-2">Transacción origen</p>
                                {detail.origin ? (
                                    <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary-50 dark:bg-secondary-700/50 border border-secondary-100 dark:border-secondary-600">
                                        <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                                            <ArrowUpRight size={14} className="text-blue-600 dark:text-blue-400" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">{detail.origin.name}</p>
                                            <p className="text-xs text-secondary-400 dark:text-secondary-500">{formatDate(detail.origin.date)}</p>
                                        </div>
                                        <p className="text-sm font-semibold text-secondary-700 dark:text-secondary-300 shrink-0">{formatCOP(detail.origin.value)}</p>
                                    </div>
                                ) : (
                                    <p className="text-sm text-secondary-400 dark:text-secondary-500 italic py-1">Sin transacción vinculada</p>
                                )}
                            </div>

                            {/* Payments */}
                            <div>
                                <p className="text-xs font-semibold text-secondary-400 dark:text-secondary-500 uppercase tracking-wide mb-2">
                                    Pagos registrados {detail.payments.length > 0 && `(${detail.payments.length})`}
                                </p>
                                {detail.payments.length === 0 ? (
                                    <p className="text-sm text-secondary-400 dark:text-secondary-500 italic py-1">Sin pagos vinculados</p>
                                ) : (
                                    <div className="space-y-2">
                                        {detail.payments.map(p => (
                                            <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl bg-secondary-50 dark:bg-secondary-700/50 border border-secondary-100 dark:border-secondary-600">
                                                <div className="w-7 h-7 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                                                    <ArrowDownRight size={14} className="text-primary-600 dark:text-primary-400" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">{p.name}</p>
                                                    <p className="text-xs text-secondary-400 dark:text-secondary-500">{formatDate(p.date)}</p>
                                                </div>
                                                <p className="text-sm font-semibold text-primary-600 dark:text-primary-400 shrink-0">{formatCOP(p.value)}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Inline income picker */}
                            {showPaymentPicker && (
                                <div className="border border-secondary-100 dark:border-secondary-600 rounded-xl p-4 space-y-3">
                                    <p className="text-xs font-semibold text-secondary-400 dark:text-secondary-500 uppercase tracking-wide">Vincular ingreso como pago</p>
                                    <input
                                        type="text"
                                        value={pickerSearch}
                                        onChange={e => setPickerSearch(e.target.value)}
                                        placeholder="Buscar ingreso..."
                                        autoFocus
                                        className="w-full px-3 py-1.5 text-xs border border-secondary-200 dark:border-secondary-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white placeholder-secondary-400"
                                    />
                                    {(() => {
                                        const filtered = pickerIncomes.filter(i =>
                                            (i.display_name ?? i.name).toLowerCase().includes(pickerSearch.toLowerCase())
                                        )
                                        return filtered.length === 0 ? (
                                            <p className="text-sm text-secondary-400 dark:text-secondary-500 italic py-1">Sin resultados</p>
                                        ) : (
                                            <div className="max-h-48 overflow-y-auto space-y-1 pr-0.5">
                                                {filtered.map(income => (
                                                    <button
                                                        key={income.id}
                                                        type="button"
                                                        onClick={() => handleLinkIncome(income.id)}
                                                        disabled={linkingId !== null}
                                                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-secondary-100 dark:border-secondary-600 hover:border-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-colors text-left disabled:opacity-40"
                                                    >
                                                        <div className="min-w-0">
                                                            <p className="text-xs font-medium text-secondary-800 dark:text-secondary-200 truncate">
                                                                {income.display_name ?? income.name}
                                                            </p>
                                                            <p className="text-[10px] text-secondary-400 dark:text-secondary-500">{income.date}</p>
                                                        </div>
                                                        <div className="flex items-center gap-1.5 shrink-0 ml-2">
                                                            {linkingId === income.id && <Loader2 size={12} className="animate-spin text-secondary-400" />}
                                                            <span className="text-xs font-semibold text-primary-600 dark:text-primary-400">{formatCOP(income.value)}</span>
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        )
                                    })()}
                                </div>
                            )}

                            {/* Balance summary */}
                            <div className="rounded-xl border border-secondary-100 dark:border-secondary-600 overflow-hidden">
                                <div className="flex justify-between px-4 py-2.5 bg-secondary-50 dark:bg-secondary-700/50">
                                    <span className="text-xs text-secondary-500 dark:text-secondary-400">Monto original</span>
                                    <span className="text-xs font-medium text-secondary-700 dark:text-secondary-300">{formatCOP(item.amount)}</span>
                                </div>
                                {detail.total_paid > 0 && (
                                    <div className="flex justify-between px-4 py-2.5 border-t border-secondary-100 dark:border-secondary-600">
                                        <span className="text-xs text-secondary-500 dark:text-secondary-400">Total pagado</span>
                                        <span className="text-xs font-medium text-primary-600 dark:text-primary-400">{formatCOP(detail.total_paid)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between px-4 py-3 border-t border-secondary-100 dark:border-secondary-600 bg-white dark:bg-secondary-800">
                                    <span className="text-sm font-semibold text-secondary-700 dark:text-secondary-200">Saldo pendiente</span>
                                    <span className={`text-sm font-bold ${
                                        detail.pending_balance <= 0
                                            ? 'text-primary-600 dark:text-primary-400'
                                            : 'text-orange-500 dark:text-orange-400'
                                    }`}>
                                        {detail.pending_balance <= 0 ? 'Saldado' : formatCOP(detail.pending_balance)}
                                    </span>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Footer */}
                {!isPaid && (
                    <div className="px-5 py-4 border-t border-secondary-100 dark:border-secondary-700 shrink-0 space-y-2">
                        {showPaymentPicker ? (
                            <button
                                onClick={() => setShowPaymentPicker(false)}
                                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium text-secondary-500 dark:text-secondary-400 border border-secondary-200 dark:border-secondary-600 hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-colors"
                            >
                                Cancelar
                            </button>
                        ) : (
                            <>
                                <button
                                    onClick={handleMarkPaid}
                                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium text-primary-600 dark:text-primary-400 border border-primary-200 dark:border-primary-800 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                                >
                                    <Check size={15} /> Marcar como pagado
                                </button>
                                <button
                                    onClick={handleOpenPicker}
                                    disabled={pickerLoading}
                                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium text-secondary-600 dark:text-secondary-300 border border-secondary-200 dark:border-secondary-600 hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-colors disabled:opacity-40"
                                >
                                    {pickerLoading ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
                                    Registrar pago
                                </button>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

export default OwedItemDetailModal
