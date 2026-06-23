import { useState } from 'react'
import { useSelector } from 'react-redux'

import { updateTransaction, deleteTransaction } from '../api/transactions.api'
import { useToast } from '../../hooks/useToast'

import type { RootState } from '../../store'
import type { Transaction } from '../types/transactions.types'

interface UseTransactionDetailOptions {
    onSuccess: () => void
}

export const useTransactionDetail = (transaction: Transaction, { onSuccess }: UseTransactionDetailOptions) => {
    const categories = useSelector((state: RootState) => state.categories.categories)

    const [form, setForm] = useState({
        name: transaction.name,
        value: String(transaction.value),
        date: transaction.date,
        category_id: transaction.category_id ? String(transaction.category_id) : '',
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
                ...(transaction.type === 'expense' && {
                    category_id: form.category_id ? Number(form.category_id) : null,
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

    return { form, setForm, isLoading, isDeleting, isValid, handleSubmit, handleDelete, categories }
}
