import { useState, useMemo } from 'react'
import { useSelector } from 'react-redux'
import { useQueryClient } from '@tanstack/react-query'
import { CreditCard, Loader2, Check } from 'lucide-react'
import Modal from '../../../components/shared/modal/Modal'
import { useDebts } from '../../debts/hooks/useDebts'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import { batchLinkDebt } from '../api/transactions.api'
import { useToast } from '../../../hooks/useToast'
import type { RootState } from '../../../store'
import type { Transaction } from '../types/transactions.types'

interface RetroactiveTCLinkModalProps {
    transactions: Transaction[]
    onClose: () => void
    onSuccess: () => void
}

const RetroactiveTCLinkModal = ({ transactions, onClose, onSuccess }: RetroactiveTCLinkModalProps) => {
    const { debts } = useDebts()
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const queryClient = useQueryClient()
    const { showSuccess, showError } = useToast()
    const { formatCurrency } = useUserPreferences()

    const tcDebts = debts.filter(d => d.category === 'tarjeta' && !d.is_archived)

    const [selectedDebtId, setSelectedDebtId] = useState('')
    const [chargeType, setChargeType] = useState<'payment' | 'charge'>('charge')
    const [isLoading, setIsLoading] = useState(false)
    const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set(transactions.map(t => t.id)))

    const allSelected = selectedIds.size === transactions.length
    const toggleAll = () => setSelectedIds(allSelected ? new Set() : new Set(transactions.map(t => t.id)))
    const toggleOne = (id: string) => setSelectedIds(prev => {
        const s = new Set(prev)
        s.has(id) ? s.delete(id) : s.add(id)
        return s
    })

    const totalSelected = useMemo(() =>
        transactions.filter(t => selectedIds.has(t.id)).reduce((s, t) => s + Math.abs(t.value ?? 0), 0),
        [selectedIds, transactions]
    )

    const handleSubmit = async () => {
        if (!selectedDebtId || selectedIds.size === 0) return
        try {
            setIsLoading(true)
            await batchLinkDebt(userId, [...selectedIds], selectedDebtId, chargeType)
            queryClient.invalidateQueries({ queryKey: ['debts', userId] })
            queryClient.invalidateQueries({ queryKey: ['spending-analysis', userId] })
            showSuccess('Vinculado', `${selectedIds.size} transacciones vinculadas a la TC`)
            onSuccess()
        } catch {
            showError('Error', 'No se pudieron vincular las transacciones')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Modal isOpen title="Vincular transacciones a TC" onClose={onClose}>
            <div className="space-y-4">
                {/* Deuda destino */}
                <div>
                    <label className="block text-xs font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">
                        Tarjeta de crédito destino
                    </label>
                    {tcDebts.length === 0 ? (
                        <p className="text-sm text-secondary-400 dark:text-secondary-500 text-center py-3">
                            No tenés tarjetas de crédito registradas
                        </p>
                    ) : (
                        <div className="space-y-1.5">
                            {tcDebts.map(d => (
                                <button key={d.id} type="button" onClick={() => setSelectedDebtId(d.id)}
                                    className={`w-full text-left px-3 py-2.5 rounded-xl border text-sm transition-colors ${
                                        selectedDebtId === d.id
                                            ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 font-medium'
                                            : 'border-secondary-100 dark:border-secondary-700 text-secondary-800 dark:text-secondary-200 hover:bg-secondary-50 dark:hover:bg-secondary-700'
                                    }`}>
                                    {d.name} · {d.creditor_name}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Tipo */}
                <div>
                    <label className="block text-xs font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">
                        Tipo de movimiento
                    </label>
                    <div className="flex gap-2">
                        {(['charge', 'payment'] as const).map(ct => (
                            <button key={ct} type="button" onClick={() => setChargeType(ct)}
                                className={`flex-1 py-2 text-sm font-medium rounded-xl border transition-colors ${
                                    chargeType === ct
                                        ? ct === 'charge'
                                            ? 'border-red-400 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                                            : 'border-primary-400 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                                        : 'border-secondary-100 dark:border-secondary-700 text-secondary-500 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-700'
                                }`}>
                                {ct === 'charge' ? 'Cargo (compra)' : 'Pago (abono)'}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Lista de transacciones */}
                <div>
                    <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-secondary-700 dark:text-secondary-300">
                            Transacciones ({selectedIds.size} de {transactions.length} · {formatCurrency(totalSelected)})
                        </label>
                        <button type="button" onClick={toggleAll}
                            className="text-xs text-primary-600 dark:text-primary-400 hover:underline">
                            {allSelected ? 'Deseleccionar todas' : 'Seleccionar todas'}
                        </button>
                    </div>
                    <div className="max-h-56 overflow-y-auto rounded-xl border border-secondary-100 dark:border-secondary-700 divide-y divide-secondary-100 dark:divide-secondary-700">
                        {transactions.map(t => {
                            const checked = selectedIds.has(t.id)
                            const label = t.display_name || t.name
                            const date = new Date(t.date).toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })
                            return (
                                <button key={t.id} type="button" onClick={() => toggleOne(t.id)}
                                    className={`w-full flex items-center gap-3 px-3 py-2 text-left transition-colors ${
                                        checked ? 'bg-primary-50 dark:bg-primary-900/10' : 'hover:bg-secondary-50 dark:hover:bg-secondary-700/50'
                                    }`}>
                                    <div className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-colors ${
                                        checked ? 'bg-primary-500 border-primary-500' : 'border-secondary-300 dark:border-secondary-600'
                                    }`}>
                                        {checked && <Check size={10} className="text-white" strokeWidth={3} />}
                                    </div>
                                    <span className="text-xs text-secondary-400 dark:text-secondary-500 w-12 shrink-0">{date}</span>
                                    <span className="flex-1 text-xs text-secondary-800 dark:text-secondary-200 truncate">{label}</span>
                                    <span className="text-xs font-medium text-secondary-700 dark:text-secondary-300 shrink-0">
                                        {formatCurrency(Math.abs(t.value ?? 0))}
                                    </span>
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* Acciones */}
                <div className="flex gap-2 pt-1">
                    <button type="button" onClick={onClose}
                        className="flex-1 py-2.5 rounded-xl border border-secondary-200 dark:border-secondary-600 text-sm font-medium text-secondary-600 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors">
                        Cancelar
                    </button>
                    <button type="button" disabled={!selectedDebtId || selectedIds.size === 0 || isLoading} onClick={handleSubmit}
                        className="flex-1 py-2.5 rounded-xl bg-primary-500 text-white text-sm font-medium hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2">
                        {isLoading ? <Loader2 size={14} className="animate-spin" /> : null}
                        Vincular {selectedIds.size > 0 ? `(${selectedIds.size})` : ''}
                    </button>
                </div>
            </div>
        </Modal>
    )
}

export default RetroactiveTCLinkModal
