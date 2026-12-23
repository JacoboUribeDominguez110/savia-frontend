import { useEffect, useRef, useState } from 'react'
import { Edit2, Trash2, Pencil, Check, X } from 'lucide-react'

import { decimalFormatter } from '../../../../utils/format'
import { fetchContribution, upsertContribution } from '../../api/expenses.api'

import type { ScheduledExpense } from '../../../../types/expenses'

interface ScheduledExpenseViewRowProps {
    expense: ScheduledExpense
    isLoading: boolean
    isAddingNew: boolean
    editingId: string | number | null
    monthYear: string
    onEdit: (expense: ScheduledExpense) => void
    onDelete: (id: number) => void
}

function isPaidThisCycle(expense: ScheduledExpense): boolean {
    if (!expense.last_payment_date || expense.due_day == null) return false
    const today = new Date()
    const lastPaid = new Date(expense.last_payment_date + 'T12:00:00')
    const dueDay = expense.due_day
    const cycleStart = today.getDate() >= dueDay
        ? new Date(today.getFullYear(), today.getMonth(), dueDay)
        : new Date(today.getFullYear(), today.getMonth() - 1, dueDay)
    return lastPaid >= cycleStart
}

const fmt = (n: number) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n)

const ScheduledExpenseViewRow = ({ expense, isLoading, isAddingNew, editingId, monthYear, onEdit, onDelete }: ScheduledExpenseViewRowProps) => {
    const [contribution, setContribution] = useState<number | null>(null)
    const [loadingContribution, setLoadingContribution] = useState(false)
    const [editingContribution, setEditingContribution] = useState(false)
    const [inputValue, setInputValue] = useState('')
    const [saving, setSaving] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (!expense.pocket_id) return
        setLoadingContribution(true)
        fetchContribution(expense.id, monthYear)
            .then(res => {
                setContribution(res.data?.amount ?? null)
            })
            .catch(() => setContribution(null))
            .finally(() => setLoadingContribution(false))
    }, [expense.id, expense.pocket_id, monthYear])

    const startEdit = () => {
        setInputValue(contribution != null ? String(Math.round(contribution)) : '')
        setEditingContribution(true)
        setTimeout(() => inputRef.current?.focus(), 0)
    }

    const cancelEdit = () => {
        setEditingContribution(false)
        setInputValue('')
    }

    const saveContribution = async () => {
        const amount = Number(inputValue)
        if (isNaN(amount) || amount < 0) return
        setSaving(true)
        try {
            await upsertContribution(expense.id, monthYear, amount)
            setContribution(amount)
            setEditingContribution(false)
            setInputValue('')
        } catch {
            // silent
        } finally {
            setSaving(false)
        }
    }

    return (
        <tr className="border-b border-secondary-100 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700/50">
            <td className="py-3 px-4 font-medium text-secondary-900 dark:text-white">{expense.name}</td>
            <td className="py-3 px-4 text-secondary-700 dark:text-secondary-300">
                <span>${decimalFormatter.format(Number(expense.amount))}</span>
                {expense.pocket_id && (
                    <div className="mt-1">
                        {loadingContribution ? (
                            <span className="text-xs text-secondary-400 dark:text-secondary-500">...</span>
                        ) : editingContribution ? (
                            <div className="flex items-center gap-1 mt-0.5">
                                <input
                                    ref={inputRef}
                                    type="number"
                                    min="0"
                                    value={inputValue}
                                    onChange={e => setInputValue(e.target.value)}
                                    onKeyDown={e => {
                                        if (e.key === 'Enter') saveContribution()
                                        if (e.key === 'Escape') cancelEdit()
                                    }}
                                    className="w-28 text-xs px-2 py-1 border border-secondary-300 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white outline-none focus:ring-1 focus:ring-primary-400"
                                    placeholder="0"
                                />
                                <button
                                    onClick={saveContribution}
                                    disabled={saving}
                                    className="p-1 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded transition-colors disabled:opacity-50"
                                >
                                    <Check size={12} />
                                </button>
                                <button
                                    onClick={cancelEdit}
                                    className="p-1 text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded transition-colors"
                                >
                                    <X size={12} />
                                </button>
                            </div>
                        ) : contribution != null ? (
                            <div className="flex items-center gap-1">
                                <span className="text-xs text-primary-600 dark:text-primary-400">
                                    Aportado: {fmt(contribution)}
                                </span>
                                <button
                                    onClick={startEdit}
                                    className="p-0.5 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-200 transition-colors"
                                >
                                    <Pencil size={10} />
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={startEdit}
                                className="text-xs text-secondary-400 dark:text-secondary-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                            >
                                + Registrar aporte
                            </button>
                        )}
                    </div>
                )}
            </td>
            <td className="py-3 px-4 text-secondary-700 dark:text-secondary-300">
                {expense.due_day == null ? (
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-secondary-100 dark:bg-secondary-700 text-secondary-500 dark:text-secondary-400">
                        Recurrente
                    </span>
                ) : (
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${expense.due_day === 1 ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400' : 'bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-400'}`}>
                        Día {expense.due_day}
                    </span>
                )}
                <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-1">
                    {expense.last_payment_date
                        ? new Date(expense.last_payment_date + 'T12:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })
                        : 'Sin pagos'}
                </p>
                {expense.due_day != null && (
                    <span className={`inline-block px-1.5 py-0.5 rounded-full text-[10px] font-medium mt-0.5 ${
                        isPaidThisCycle(expense)
                            ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400'
                            : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                    }`}>
                        {isPaidThisCycle(expense) ? 'Pagado' : 'Pendiente'}
                    </span>
                )}
            </td>
            <td className="py-3 px-4">
                <span className="px-2 py-1 rounded-full text-xs font-medium bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300">
                    {expense.expense_type_name}
                </span>
            </td>
            <td className="py-3 px-4 text-secondary-700 dark:text-secondary-300">{expense.percentage}%</td>
            <td className="py-3 px-4">
                <div className="flex items-center justify-end space-x-2">
                    <button
                        onClick={() => onEdit(expense)}
                        disabled={isAddingNew || (editingId !== null && editingId !== expense.id) || isLoading}
                        className="p-2 text-secondary-500 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Edit2 size={16} />
                    </button>
                    <button
                        onClick={() => onDelete(expense.id)}
                        disabled={isAddingNew || editingId !== null || isLoading}
                        className="p-2 text-error hover:bg-error/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </td>
        </tr>
    )
}

export default ScheduledExpenseViewRow
