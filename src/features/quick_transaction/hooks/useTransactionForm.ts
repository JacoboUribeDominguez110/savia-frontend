import { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'

import { createTransaction } from '../api/quick_transaction.api'
import { useToast } from '../../../hooks/useToast'
import { todayISO } from '../helpers/quick_transaction.helpers'
import { bumpTransactionsTick } from '../../../store/slices/sharedSlice'
import { useExpenses } from '../../expenses/hooks/useExpenses'

import type { RootState } from '../../../store'

type TransactionFormType = 'expense' | 'income'

const defaultForm = () => ({ name: '', amount: '', budget_id: '', date: todayISO(), real_date: '' })

interface UseTransactionFormOptions {
    onSuccess: () => void
}

export const useTransactionForm = (type: TransactionFormType, { onSuccess }: UseTransactionFormOptions) => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const { scheduledExpenses, variableExpenses } = useExpenses()

    const dispatch = useDispatch()

    const [form, setForm] = useState(defaultForm)
    const [showAdvanced, setShowAdvanced] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    const { showSuccess, showError } = useToast()

    const budgets = [
        ...scheduledExpenses.map(e => ({ id: e.id, name: e.name, type: 'Programado' as const })),
        ...variableExpenses.map(e => ({ id: e.id, name: e.name, type: 'Variable' as const })),
    ]

    const isValid = form.amount.trim() !== '' && form.name.trim() !== ''

    const handleSubmit = async () => {
        if (!isValid) return
        try {
            setIsLoading(true)
            await createTransaction({
                user_id: userId,
                type,
                name: form.name,
                value: Number(form.amount),
                ...(form.date && { date: form.date }),
                ...(type === 'income' && form.real_date && { real_date: form.real_date }),
                ...(type === 'expense' && form.budget_id && { budget_id: Number(form.budget_id) }),
            })
            dispatch(bumpTransactionsTick())
            showSuccess('Registrado', `${type === 'expense' ? 'Gasto' : 'Ingreso'} registrado correctamente`)
            onSuccess()
        } catch {
            showError('Error', `No se pudo registrar el ${type === 'expense' ? 'gasto' : 'ingreso'}`)
        } finally {
            setIsLoading(false)
        }
    }

    const toggleAdvanced = () => setShowAdvanced(v => !v)

    return { form, setForm, showAdvanced, toggleAdvanced, isLoading, isValid, handleSubmit, budgets }
}
