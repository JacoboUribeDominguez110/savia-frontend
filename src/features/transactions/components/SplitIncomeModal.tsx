import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'

import Modal from '../../../components/shared/modal/Modal'
import { splitTransaction } from '../api/transactions.api'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import { useToast } from '../../../hooks/useToast'
import type { IncomeSummaryItem } from '../api/transactions.api'

interface Props {
    income: IncomeSummaryItem
    onClose: () => void
    onSuccess: () => void
}

interface PartForm {
    name: string
    value: string
}

const SplitIncomeModal = ({ income, onClose, onSuccess }: Props) => {
    const { formatCurrency } = useUserPreferences()
    const { showSuccess, showError } = useToast()
    const displayName = income.display_name ?? income.name

    const half = Math.round(income.value / 2 * 100) / 100
    const [parts, setParts] = useState<PartForm[]>([
        { name: displayName, value: String(half) },
        { name: displayName, value: String(income.value - half) },
    ])
    const [isSplitting, setIsSplitting] = useState(false)

    const partsSum = parts.reduce((s, p) => s + (Number(p.value) || 0), 0)
    const remaining = Math.round((income.value - partsSum) * 100) / 100
    const isBalanced = Math.abs(remaining) < 0.01
    const isValid = parts.length >= 2 && parts.every(p => p.name.trim() && Number(p.value) > 0) && isBalanced

    const updatePart = (i: number, field: keyof PartForm, val: string) =>
        setParts(prev => prev.map((p, idx) => idx === i ? { ...p, [field]: val } : p))

    const addPart = () =>
        setParts(prev => [...prev, { name: displayName, value: '' }])

    const removePart = (i: number) =>
        setParts(prev => prev.filter((_, idx) => idx !== i))

    const handleSplit = async () => {
        if (!isValid) return
        try {
            setIsSplitting(true)
            await splitTransaction(income.id, parts.map(p => ({
                name: p.name.trim(),
                value: Number(p.value),
                budget_id: null,
            })))
            showSuccess('Ingreso dividido')
            onSuccess()
        } catch {
            showError('No se pudo dividir el ingreso')
            setIsSplitting(false)
        }
    }

    return (
        <Modal isOpen title="Dividir ingreso" onClose={onClose}>
            <div className="space-y-4">
                <p className="text-xs text-secondary-500 dark:text-secondary-400">
                    Total: <span className="font-semibold text-green-600 dark:text-green-400">{formatCurrency(income.value)}</span>
                </p>

                <div className="space-y-2">
                    {parts.map((part, i) => (
                        <div key={i} className="flex items-center gap-2">
                            <input
                                type="text"
                                placeholder="Nombre"
                                value={part.name}
                                onChange={e => updatePart(i, 'name', e.target.value)}
                                className="flex-1 px-3 py-2 text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-800 text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                            />
                            <input
                                type="number"
                                placeholder="Monto"
                                value={part.value}
                                onChange={e => updatePart(i, 'value', e.target.value)}
                                className="w-28 px-3 py-2 text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-800 text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                            />
                            {parts.length > 2 && (
                                <button
                                    type="button"
                                    onClick={() => removePart(i)}
                                    className="p-2 text-secondary-400 hover:text-red-500 transition-colors"
                                >
                                    <Trash2 size={15} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>

                <button
                    type="button"
                    onClick={addPart}
                    className="flex items-center gap-1.5 text-sm text-primary-600 dark:text-primary-400 font-medium hover:text-primary-700 transition-colors"
                >
                    <Plus size={14} /> Agregar parte
                </button>

                <div className={`text-sm font-medium ${isBalanced ? 'text-green-600 dark:text-green-400' : 'text-red-500'}`}>
                    Restante: {formatCurrency(remaining)}
                </div>

                <div className="flex gap-3 pt-1">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 py-2.5 border border-secondary-200 dark:border-secondary-600 text-secondary-700 dark:text-secondary-300 font-medium rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-sm"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={handleSplit}
                        disabled={!isValid || isSplitting}
                        className="flex-1 py-2.5 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm"
                    >
                        {isSplitting ? 'Dividiendo...' : 'Dividir'}
                    </button>
                </div>
            </div>
        </Modal>
    )
}

export default SplitIncomeModal
