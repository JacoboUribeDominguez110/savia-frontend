import { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'

import { createTransaction } from '../api/quick_transaction.api'
import { useToast } from '../../hooks/useToast'
import { todayISO } from '../helpers/quick_transaction.helpers'
import { bumpTransactionsTick } from '../../store/slices/sharedSlice'
import { useCategories } from '../../shared/hooks/useCategories'

import type { RootState } from '../../store'

type TransactionFormType = 'expense' | 'income'

const defaultForm = () => ({ name: '', amount: '', category_id: '', date: todayISO() })

interface UseTransactionFormOptions {
    onSuccess: () => void
}

export const useTransactionForm = (type: TransactionFormType, { onSuccess }: UseTransactionFormOptions) => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const { categories } = useCategories()

    const dispatch = useDispatch()

    const [form, setForm] = useState(defaultForm)
    const [showAdvanced, setShowAdvanced] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    const { showSuccess, showError } = useToast()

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
                ...(type === 'expense' && form.category_id && { category_id: Number(form.category_id) }),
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

    return { form, setForm, showAdvanced, toggleAdvanced, isLoading, isValid, handleSubmit, categories }
}
