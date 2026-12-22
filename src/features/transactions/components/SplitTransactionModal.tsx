import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'

import Modal from '../../../components/shared/modal/Modal'
import { splitTransaction } from '../api/transactions.api'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import { useToast } from '../../../hooks/useToast'
import type { Transaction } from '../types/transactions.types'
import type { Debt } from '../../debts/types/debts.types'
import type { Goal } from '../../goals/hooks/useGoals'

interface Budget {
    id: string | number
    name: string
    type: string
}

interface Props {
    transaction: Transaction
    budgets: Budget[]
    debts: Debt[]
    goals: Goal[]
    onSuccess: () => void
    onClose: () => void
}

interface PartForm {
    name: string
    value: string
    destination: string // '' | 'budget:{id}' | 'debt:{id}' | 'goal:{id}'
}

function encodeDestination(tx: Transaction): string {
    if (tx.budget_id) return `budget:${tx.budget_id}`
    if (tx.debt_id) return `debt:${tx.debt_id}`
    if (tx.goal_id) return `goal:${tx.goal_id}`
    return ''
}

function initParts(tx: Transaction): PartForm[] {
    const displayName = tx.display_name ?? tx.name
    const half = Math.round(tx.value / 2 * 100) / 100
    const destination = encodeDestination(tx)
    return [
        { name: displayName, value: String(half), destination },
        { name: displayName, value: String(tx.value - half), destination },
    ]
}

const SplitTransactionModal = ({ transaction, budgets, debts, goals, onSuccess, onClose }: Props) => {
    const { formatCurrency } = useUserPreferences()
    const { showSuccess, showError } = useToast()
    const queryClient = useQueryClient()
    const [parts, setParts] = useState<PartForm[]>(() => initParts(transaction))
    const [isSplitting, setIsSplitting] = useState(false)

    const partsSum = parts.reduce((s, p) => s + (Number(p.value) || 0), 0)
    const remaining = Math.round((transaction.value - partsSum) * 100) / 100
    const isBalanced = Math.abs(remaining) < 0.01
    const isValid = parts.length >= 2 && parts.every(p => p.name.trim() && Number(p.value) > 0) && isBalanced

    const updatePart = (i: number, field: keyof PartForm, val: string) =>
        setParts(prev => prev.map((p, idx) => idx === i ? { ...p, [field]: val } : p))

    const addPart = () =>
        setParts(prev => [...prev, { name: transaction.display_name ?? transaction.name, value: '', destination: encodeDestination(transaction) }])

    const removePart = (i: number) =>
        setParts(prev => prev.filter((_, idx) => idx !== i))

    const handleSplit = async () => {
        if (!isValid) return
        try {
            setIsSplitting(true)
            await splitTransaction(transaction.id, parts.map(p => {
                const dest = p.destination
                return {
                    name: p.name.trim(),
                    value: Number(p.value),
                    budget_id: dest.startsWith('budget:') ? Number(dest.slice(7)) : null,
                    debt_id: dest.startsWith('debt:') ? dest.slice(5) : null,
                    goal_id: dest.startsWith('goal:') ? dest.slice(5) : null,
                }
            }))
            showSuccess('Dividido', `Transacción dividida en ${parts.length} partes`)
            if (parts.some(p => p.destination.startsWith('goal:'))) {
                queryClient.invalidateQueries({ queryKey: ['goals'] })
            }
            onSuccess()
        } catch {
            showError('Error', 'No se pudo dividir la transacción')
        } finally {
            setIsSplitting(false)
        }
    }

    return (
        <Modal isOpen title="Dividir transacción" onClose={onClose}>
            <div className="space-y-4">
                <div className="bg-secondary-50 dark:bg-secondary-700/50 rounded-xl px-4 py-3 flex items-center justify-between">
                    <span className="text-sm text-secondary-700 dark:text-secondary-300 font-medium truncate mr-3">{transaction.display_name ?? transaction.name}</span>
                    <span className="text-sm font-semibold text-secondary-900 dark:text-white shrink-0">{formatCurrency(transaction.value)}</span>
                </div>

                <div className="space-y-3">
                    {parts.map((part, i) => (
                        <div key={i} className="border border-secondary-100 dark:border-secondary-600 rounded-xl p-3 space-y-2.5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-secondary-500 dark:text-secondary-400">Parte {i + 1}</span>
                                {parts.length > 2 && (
                                    <button
                                        type="button"
                                        onClick={() => removePart(i)}
                                        className="text-red-400 hover:text-red-600 transition-colors"
                                    >
                                        <Trash2 size={13} />
                                    </button>
                                )}
                            </div>
                            <input
                                type="text"
                                placeholder="Nombre"
                                value={part.name}
                                onChange={e => updatePart(i, 'name', e.target.value)}
                                className="w-full px-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-lg text-sm bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                            />
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400 font-medium text-sm">$</span>
                                    <input
                                        type="number"
                                        min="0"
                                        step="any"
                                        placeholder="0"
                                        value={part.value}
                                        onChange={e => updatePart(i, 'value', e.target.value)}
                                        className="w-full pl-7 pr-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-lg text-sm bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                                    />
                                </div>
                                <select
                                    value={part.destination}
                                    onChange={e => updatePart(i, 'destination', e.target.value)}
                                    className="flex-1 px-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-lg text-sm bg-white dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                                >
                                    <option value="">Sin asignar</option>
                                    {budgets.length > 0 && (
                                        <optgroup label="Presupuestos">
                                            {budgets.map(b => (
                                                <option key={`budget:${b.id}`} value={`budget:${b.id}`}>{b.name} ({b.type})</option>
                                            ))}
                                        </optgroup>
                                    )}
                                    {debts.length > 0 && (
                                        <optgroup label="Deudas">
                                            {debts.map(d => (
                                                <option key={`debt:${d.id}`} value={`debt:${d.id}`}>{d.name}</option>
                                            ))}
                                        </optgroup>
                                    )}
                                    {goals.length > 0 && (
                                        <optgroup label="Objetivos">
                                            {goals.map(g => (
                                                <option key={`goal:${g.id}`} value={`goal:${g.id}`}>{g.title}</option>
                                            ))}
                                        </optgroup>
                                    )}
                                </select>
                            </div>
                        </div>
                    ))}
                </div>

                <button
                    type="button"
                    onClick={addPart}
                    className="flex items-center gap-1.5 text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
                >
                    <Plus size={12} />
                    Agregar parte
                </button>

                <div className={`flex items-center justify-between text-sm px-4 py-2.5 rounded-xl ${
                    isBalanced
                        ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400'
                        : 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400'
                }`}>
                    <span className="font-medium">Total asignado</span>
                    <span className="font-semibold">
                        {formatCurrency(partsSum)} de {formatCurrency(transaction.value)}
                        {!isBalanced && ` (${remaining > 0 ? 'faltan' : 'sobran'} ${formatCurrency(Math.abs(remaining))})`}
                    </span>
                </div>

                <div className="flex gap-3 pt-1">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 py-2.5 border border-secondary-200 dark:border-secondary-600 text-secondary-700 dark:text-secondary-200 font-medium rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-sm"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={handleSplit}
                        disabled={!isValid || isSplitting}
                        className="flex-1 py-2.5 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 active:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm"
                    >
                        {isSplitting ? 'Dividiendo...' : 'Dividir'}
                    </button>
                </div>
            </div>
        </Modal>
    )
}

export default SplitTransactionModal
