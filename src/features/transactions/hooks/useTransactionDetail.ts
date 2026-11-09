import { useState } from 'react'

import { updateTransaction, deleteTransaction } from '../api/transactions.api'
import { useToast } from '../../../hooks/useToast'
import { useExpenses } from '../../expenses/hooks/useExpenses'
import { useDebts } from '../../debts/hooks/useDebts'

import type { Transaction } from '../types/transactions.types'

interface UseTransactionDetailOptions {
    onSuccess: () => void
}

export const useTransactionDetail = (transaction: Transaction, { onSuccess }: UseTransactionDetailOptions) => {
    const { scheduledExpenses, variableExpenses } = useExpenses()
    const { debts } = useDebts()

    const budgets = [
        ...scheduledExpenses.map(e => ({ id: e.id, name: e.name, type: 'Programado' as const })),
        ...variableExpenses.map(e => ({ id: e.id, name: e.name, type: 'Variable' as const })),
    ]

    const [form, setForm] = useState({
        name: transaction.name,
        value: String(transaction.value),
        date: transaction.date.slice(0, 10),
        real_date: transaction.real_date ? transaction.real_date.slice(0, 10) : '',
        budget_id: transaction.budget_id ? String(transaction.budget_id) : '',
        debt_id: transaction.debt_id ?? '',
        notes: transaction.notes ?? '',
    })
    const [isLoading, setIsLoading] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)

    const { showSuccess, showError } = useToast()

    const isValid = form.name.trim() !== '' && form.value.trim() !== '' && Number(form.value) > 0

    const handleSubmit = async () => {
        if (!isValid) return
        try {
            setIsLoading(true)
            await updateTransaction(transaction.id, {
                name: form.name,
                value: Number(form.value),
                date: form.date || undefined,
                ...(transaction.type === 'income' && { real_date: form.real_date || null }),
                ...(transaction.type === 'expense' && {
                    budget_id: form.budget_id ? Number(form.budget_id) : null,
                    debt_id: form.debt_id || null,
                }),
                notes: form.notes.trim() || null,
            })
            showSuccess('Actualizado', 'Transacción actualizada correctamente')
            onSuccess()
        } catch {
            showError('Error', 'No se pudo actualizar la transacción')
        } finally {
            setIsLoading(false)
        }
    }

    const handleDelete = async () => {
        try {
            setIsDeleting(true)
            await deleteTransaction(transaction.id)
            showSuccess('Eliminado', 'Transacción eliminada correctamente')
            onSuccess()
        } catch {
            showError('Error', 'No se pudo eliminar la transacción')
        } finally {
            setIsDeleting(false)
        }
    }

    return { form, setForm, isLoading, isDeleting, isValid, handleSubmit, handleDelete, budgets, debts }
}
