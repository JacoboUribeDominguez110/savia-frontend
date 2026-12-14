import { useState } from 'react'

import { useToast } from '../../../hooks/useToast'
import { hasErrors } from '../../../utils/form/common-validations'
import { getCreateVariableExpenseErrors } from '../../../utils/form/variable-validations'
import { useSelector, useDispatch } from 'react-redux'
import { useQueryClient } from '@tanstack/react-query'

import { createVariableExpense as apiCreate, updateVariableExpense as apiUpdate, deleteVariableExpense as apiDelete } from '../api/expenses.api'
import { useCategories } from '../../categories/hooks/useCategories'
import { bumpTransactionsTick } from '../../../store/slices/sharedSlice'

import type { RootState, AppDispatch } from '../../../store'
import type { VariableExpense } from '../../../types/expenses'

interface UseVariableExpensesOptions {
    expenses: VariableExpense[]
    setExpenses: React.Dispatch<React.SetStateAction<VariableExpense[]>>
}

export const useVariableExpenses = ({ setExpenses }: UseVariableExpensesOptions) => {
    const { showSuccess, showError } = useToast()
    const { categories } = useCategories()
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const dispatch = useDispatch<AppDispatch>()
    const queryClient = useQueryClient()
    const [isLoading, setIsLoading] = useState(false)

    const invalidateDependentCaches = () => {
        dispatch(bumpTransactionsTick())
        queryClient.invalidateQueries({ queryKey: ['spending-analysis', userId] })
    }
    const [isAddingNew, setIsAddingNew] = useState(false)
    const [editingId, setEditingId] = useState<number | null>(null)
    const [formData, setFormData] = useState({ name: '', unit_value: '', quantity: '', category_id: '' })
    const [errors, setErrors] = useState<Record<string, string>>({})

    const resetForm = () => {
        setFormData({ name: '', unit_value: '', quantity: '', category_id: '' })
        setErrors({})
    }

    const uv = Number(formData.unit_value)
    const qty = Number(formData.quantity)
    const previewTotal = !isNaN(uv) && !isNaN(qty) ? uv * qty : 0

    const handleEdit = (expense: VariableExpense) => {
        setEditingId(expense.id)
        setFormData({
            name: expense.name,
            unit_value: expense.unit_value,
            quantity: expense.quantity.toString(),
            category_id: expense.category_id != null ? String(expense.category_id) : '',
        })
        setIsAddingNew(false)
    }

    const handleCancel = () => {
        setEditingId(null)
        setIsAddingNew(false)
        resetForm()
    }

    const handleAddNew = () => {
        setIsAddingNew(true)
        setEditingId(null)
        resetForm()
    }

    const handleSubmit = async () => {
        const validationErrors = getCreateVariableExpenseErrors(formData)
        setErrors(validationErrors)
        if (hasErrors(validationErrors)) return

        const quantity = Number(formData.quantity)
        const total = quantity * Number(formData.unit_value)
        const selectedCategory = categories.find(c => String(c.id) === formData.category_id)

        try {
            setIsLoading(true)
            const response = await apiCreate({
                name: formData.name.trim(),
                unit_value: Number(formData.unit_value),
                category_id: Number(formData.category_id),
                user_id: userId,
                quantity,
                expense_date: new Date().toISOString(),
                description: formData.name.trim(),
            })

            const newExpense: VariableExpense = {
                id: response.data.id,
                name: formData.name.trim(),
                unit_value: formData.unit_value,
                quantity,
                category_color: '',
                total: total.toString(),
                expense_date: new Date().toISOString(),
                description: formData.name.trim(),
                created_at: new Date().toISOString(),
                expense_type_name: 'Variable',
                expense_type: 'variable',
                personas: '',
                participants: [],
                category_id: formData.category_id ? Number(formData.category_id) : null,
                category_name: selectedCategory?.name ?? null,
            }

            setExpenses(prev => [...prev, newExpense])
            setIsAddingNew(false)
            resetForm()
            invalidateDependentCaches()
            showSuccess('Registrado', 'Gasto variable creado exitosamente')
        } catch {
            showError('Error', 'Ocurrió un error inesperado al crear el gasto')
        } finally {
            setIsLoading(false)
        }
    }

    const handleEditSubmit = async () => {
        const validationErrors = getCreateVariableExpenseErrors(formData)
        setErrors(validationErrors)
        if (hasErrors(validationErrors) || !editingId) return

        const quantity = Number(formData.quantity)
        const total = quantity * Number(formData.unit_value)
        const selectedCategory = categories.find(c => String(c.id) === formData.category_id)

        try {
            setIsLoading(true)
            await apiUpdate(editingId, {
                name: formData.name.trim(),
                unit_value: Number(formData.unit_value),
                quantity,
                ...(formData.category_id && { category_id: Number(formData.category_id) }),
            })
            setExpenses(prev => prev.map(e =>
                e.id === editingId
                    ? {
                        ...e,
                        name: formData.name.trim(),
                        unit_value: formData.unit_value,
                        quantity,
                        total: total.toString(),
                        category_id: formData.category_id ? Number(formData.category_id) : null,
                        category_name: selectedCategory?.name ?? null,
                    }
                    : e
            ))
            setEditingId(null)
            resetForm()
            invalidateDependentCaches()
            showSuccess('Actualizado', 'Gasto actualizado exitosamente')
        } catch {
            showError('Error', 'Ocurrió un error inesperado al actualizar el gasto')
        } finally {
            setIsLoading(false)
        }
    }

    const handleDelete = async (id: number) => {
        try {
            setIsLoading(true)
            await apiDelete(id)
            setExpenses(prev => prev.filter(e => e.id !== id))
            invalidateDependentCaches()
            showSuccess('Eliminado', 'Gasto eliminado exitosamente')
        } catch {
            showError('Error', 'Ocurrió un error inesperado al eliminar el gasto')
        } finally {
            setIsLoading(false)
        }
    }

    return {
        isLoading, isAddingNew, editingId,
        formData, setFormData, errors,
        previewTotal, categories,
        handleEdit, handleCancel, handleAddNew,
        handleSubmit, handleEditSubmit, handleDelete,
    }
}
