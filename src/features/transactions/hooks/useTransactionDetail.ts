import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useDispatch, useSelector } from 'react-redux'

import { updateTransaction, deleteTransaction, markTransactionAsLoan, unmarkTransactionAsLoan, linkPaymentToOwedItem } from '../api/transactions.api'
import { fetchArchivedBudgets } from '../../expenses/api/expenses.api'
import { useToast } from '../../../hooks/useToast'
import { useExpenses } from '../../expenses/hooks/useExpenses'
import { useDebts } from '../../debts/hooks/useDebts'
import { useGoals } from '../../goals/hooks/useGoals'
import { bumpTransactionsTick } from '../../../store/slices/sharedSlice'

import type { RootState } from '../../../store'
import type { Transaction } from '../types/transactions.types'

interface UseTransactionDetailOptions {
    onSuccess: () => void
}

export const useTransactionDetail = (transaction: Transaction, { onSuccess }: UseTransactionDetailOptions) => {
    const { scheduledExpenses, variableExpenses } = useExpenses()
    const { debts, owedItems } = useDebts()
    const { columns: goalColumns } = useGoals()
    const activeGoals = [
        ...goalColumns.short,
        ...goalColumns.medium,
        ...goalColumns.long,
    ].filter(g => g.isActive)
    const dispatch = useDispatch()
    const queryClient = useQueryClient()
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const { data: archivedBudgetsData } = useQuery({
        queryKey: ['expenses', 'archived', userId],
        queryFn: () => fetchArchivedBudgets(userId),
        select: res => res.data,
        staleTime: 5 * 60 * 1000,
    })

    const activeBudgets = [
        ...scheduledExpenses.map(e => ({ id: e.id, name: e.name, type: 'Programado' as const })),
        ...variableExpenses.map(e => ({ id: e.id, name: e.name, type: 'Variable' as const })),
    ]

    const archivedBudgets = (archivedBudgetsData ?? []).map(e => ({
        id: e.id,
        name: e.name,
        type: e.type === 'scheduled' ? 'Programado' as const : 'Variable' as const,
    }))

    const [form, setForm] = useState({
        name: transaction.name,
        display_name: transaction.display_name ?? '',
        value: String(transaction.value),
        date: transaction.date.slice(0, 10),
        real_date: transaction.real_date ? transaction.real_date.slice(0, 10) : '',
        budget_id: transaction.budget_id ? String(transaction.budget_id) : '',
        debt_id: transaction.debt_id ?? '',
        goal_id: transaction.goal_id ?? '',
        notes: transaction.notes ?? '',
        charge_type: transaction.charge_type ?? 'payment' as 'payment' | 'charge',
    })
    const [isLoading, setIsLoading] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)
    const [loanName, setLoanName] = useState('')
    const [loanDirection, setLoanDirection] = useState<'lent' | 'borrowed'>('lent')
    const [isMarkingLoan, setIsMarkingLoan] = useState(false)
    const [isUnmarkingLoan, setIsUnmarkingLoan] = useState(false)
    const [selectedOwedItemId, setSelectedOwedItemId] = useState('')
    const [markPaidOnLink, setMarkPaidOnLink] = useState(false)
    const [isLinkingPayment, setIsLinkingPayment] = useState(false)

    const { showSuccess, showError } = useToast()

    const isValid = form.name.trim() !== '' && form.value.trim() !== '' && Number(form.value) > 0

    const invalidateDebts = () => queryClient.invalidateQueries({ queryKey: ['debts', userId] })

    const handleSubmit = async () => {
        if (!isValid) return
        try {
            setIsLoading(true)
            await updateTransaction(transaction.id, {
                name: form.name,
                display_name: form.display_name.trim() || null,
                value: Number(form.value),
                date: form.date || undefined,
                ...(transaction.type === 'income' && { real_date: form.real_date || null }),
                ...(transaction.type === 'expense' && {
                    budget_id: form.budget_id ? Number(form.budget_id) : null,
                    debt_id: form.debt_id || null,
                    goal_id: form.goal_id || null,
                    ...(form.debt_id && { charge_type: form.charge_type }),
                }),
                notes: form.notes.trim() || null,
            })
            dispatch(bumpTransactionsTick())
            queryClient.invalidateQueries({ queryKey: ['spending-analysis', userId] })
            if (form.goal_id) queryClient.invalidateQueries({ queryKey: ['goals'] })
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

    const handleMarkAsLoan = async () => {
        if (!loanName.trim()) return
        try {
            setIsMarkingLoan(true)
            await markTransactionAsLoan(transaction.id, { name: loanName.trim(), direction: loanDirection })
            await invalidateDebts()
            showSuccess('Préstamo registrado', `Vinculado a ${loanName.trim()}`)
            onSuccess()
        } catch {
            showError('Error', 'No se pudo marcar la transacción como préstamo')
        } finally {
            setIsMarkingLoan(false)
        }
    }

    const handleUnmarkLoan = async () => {
        try {
            setIsUnmarkingLoan(true)
            await unmarkTransactionAsLoan(transaction.id)
            await invalidateDebts()
            showSuccess('Préstamo eliminado', 'La transacción ya no está marcada como préstamo')
            onSuccess()
        } catch {
            showError('Error', 'No se pudo desmarcar el préstamo')
        } finally {
            setIsUnmarkingLoan(false)
        }
    }

    const handleLinkPayment = async () => {
        if (!selectedOwedItemId) return
        try {
            setIsLinkingPayment(true)
            await linkPaymentToOwedItem(transaction.id, { owed_item_id: selectedOwedItemId })
            await invalidateDebts()
            showSuccess('Pago vinculado', 'Pago vinculado correctamente')
            onSuccess()
        } catch {
            showError('Error', 'No se pudo vincular el pago')
        } finally {
            setIsLinkingPayment(false)
        }
    }

    return {
        form, setForm, isLoading, isDeleting, isValid, handleSubmit, handleDelete, activeBudgets, archivedBudgets, debts, activeGoals, owedItems,
        loanName, setLoanName, loanDirection, setLoanDirection,
        isMarkingLoan, isUnmarkingLoan, handleMarkAsLoan, handleUnmarkLoan,
        selectedOwedItemId, setSelectedOwedItemId, markPaidOnLink, setMarkPaidOnLink,
        isLinkingPayment, handleLinkPayment,
    }
}
