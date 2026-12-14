import { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useQueryClient } from '@tanstack/react-query'

import { useToast } from '../../../hooks/useToast'
import { useCategories } from '../../categories/hooks/useCategories'
import {
    createScheduledExpense as apiCreate,
    updateScheduledExpense as apiUpdate,
    deleteScheduledExpense as apiDelete,
} from '../api/expenses.api'
import { bumpTransactionsTick } from '../../../store/slices/sharedSlice'

import type { RootState, AppDispatch } from '../../../store'
import type { ScheduledExpense } from '../../../types/expenses'

interface UseScheduledExpensesOptions {
    expenses: ScheduledExpense[]
    setExpenses: (expenses: ScheduledExpense[]) => void
}

export const useScheduledExpenses = ({ expenses, setExpenses }: UseScheduledExpensesOptions) => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const dispatch = useDispatch<AppDispatch>()
    const queryClient = useQueryClient()
    const { showSuccess, showError } = useToast()
    const { categories } = useCategories()

    const invalidateDependentCaches = () => {
        dispatch(bumpTransactionsTick())
        queryClient.invalidateQueries({ queryKey: ['spending-analysis', userId] })
    }

    const [isAddingNew, setIsAddingNew] = useState(false)
    const [editingId, setEditingId] = useState<string | number | null>(null)
    const [formData, setFormData] = useState({ name: '', amount: '', due_day: '1' as '1' | '15' | 'none', category_id: '', percentage: '100' })
    const [errors, setErrors] = useState<Record<string, string>>({})
    const [isLoading, setIsLoading] = useState(false)
    const [apiError, setApiError] = useState<string | null>(null)
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

    const toDueDay = (val: '1' | '15' | 'none'): 1 | 15 | null =>
        val === 'none' ? null : val === '1' ? 1 : 15

    const fromDueDay = (val: 1 | 15 | null): '1' | '15' | 'none' =>
        val == null ? 'none' : (String(val) as '1' | '15')

    const resetForm = () => {
        setFormData({ name: '', amount: '', due_day: '1', category_id: '', percentage: '100' })
        setErrors({})
    }

    const validateForm = () => {
        const newErrors: Record<string, string> = {}
        if (!formData.name.trim()) newErrors.name = 'El nombre es requerido'
        if (!formData.amount || isNaN(Number(formData.amount)) || Number(formData.amount) <= 0)
            newErrors.amount = 'El valor debe ser un número mayor a 0'
        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const updateScheduledExpense = async (id: string | number) => {
        try {
            setIsLoading(true)
            setApiError(null)
            const response = await apiUpdate(id, {
                name: formData.name.trim(),
                amount: Number(formData.amount),
                due_day: toDueDay(formData.due_day),
                percentage: Number(formData.percentage),
                user_id: userId,
                ...(formData.category_id && { category_id: Number(formData.category_id) }),
            })
            if (response.success) {
                const oldExpense = expenses.find(e => e.id === id)
                if (!oldExpense) throw new Error('Updated expense not found')
                const newExpense: typeof oldExpense = {
                    ...oldExpense,
                    name: formData.name.trim(),
                    amount: formData.amount,
                    due_day: toDueDay(formData.due_day),
                    percentage: Number(formData.percentage),
                    ...(formData.category_id && { category_id: Number(formData.category_id) }),
                }
                setExpenses(expenses.map(e => e.id === id ? newExpense : e))
                setEditingId(null)
                resetForm()
                invalidateDependentCaches()
            } else {
                setApiError('Error al actualizar el gasto programado')
            }
        } catch (error) {
            setApiError(error instanceof Error ? error.message : 'Error desconocido al actualizar')
        } finally {
            setIsLoading(false)
        }
    }

    const createScheduledExpense = async (newExpense: ScheduledExpense) => {
        try {
            setIsLoading(true)
            setApiError(null)
            const response = await apiCreate({
                name: newExpense.name,
                amount: Number(newExpense.amount),
                due_day: newExpense.due_day,
                percentage: Number(formData.percentage),
                user_id: '1bc12aed-a38b-468a-8fd7-a4247a087b20',
                ...(formData.category_id && { category_id: Number(formData.category_id) }),
            })
            if (response.success) {
                const matchedCategory = categories.find(c => c.id === response.data.category_id)
                const updatedExpense = {
                    ...newExpense,
                    id: response.data.id,
                    user_id: response.data.user_id,
                    category_id: response.data.category_id,
                    expense_type_id: Number(response.data.category_id),
                    expense_type_name: matchedCategory?.name ?? newExpense.expense_type_name,
                    category_color: matchedCategory?.color ?? '',
                    is_active: response.data.is_active,
                    created_at: response.data.created_at,
                    updated_at: response.data.updated_at,
                }
                setExpenses([...expenses, updatedExpense])
                setIsAddingNew(false)
                resetForm()
                invalidateDependentCaches()
            } else {
                setApiError('Error al crear el gasto programado')
            }
        } catch (error) {
            setApiError(error instanceof Error ? error.message : 'Error desconocido al crear')
        } finally {
            setIsLoading(false)
        }
    }

    const handleSubmit = async () => {
        if (!validateForm()) return
        if (editingId) {
            await updateScheduledExpense(editingId)
        } else {
            await createScheduledExpense({
                id: Date.now(),
                name: formData.name.trim(),
                amount: formData.amount,
                due_day: toDueDay(formData.due_day),
                category_color: '',
                expense_type_id: 1,
                expense_type_name: 'Programado',
                percentage: 100,
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            })
        }
    }

    const handleEdit = (expense: ScheduledExpense) => {
        setEditingId(expense.id)
        setFormData({ name: expense.name, amount: expense.amount, due_day: fromDueDay(expense.due_day), category_id: expense.expense_type_id != null ? String(expense.expense_type_id) : '', percentage: String(expense.percentage) })
        setIsAddingNew(false)
    }

    const handleCancel = () => {
        setEditingId(null)
        setIsAddingNew(false)
        resetForm()
    }

    const handleDelete = async (id: number) => {
        try {
            setIsLoading(true)
            await apiDelete(id)
            setExpenses(expenses.filter(e => e.id !== id))
            invalidateDependentCaches()
            showSuccess('Eliminado', 'Gasto eliminado exitosamente')
        } catch {
            showError('Error', 'Ocurrió un error inesperado al eliminar el gasto')
        } finally {
            setIsLoading(false)
        }
    }

    const handleAddNew = () => {
        setIsAddingNew(true)
        setEditingId(null)
        resetForm()
    }

    const sortedExpenses = [...expenses].sort((a, b) => a.name.localeCompare(b.name, 'es'))
    const uniqueCategories = [...new Set(sortedExpenses.map(e => e.expense_type_name).filter(Boolean))]
    const filteredExpenses = selectedCategory
        ? sortedExpenses.filter(e => e.expense_type_name === selectedCategory)
        : sortedExpenses

    return {
        isAddingNew,
        editingId,
        formData,
        setFormData,
        errors,
        isLoading,
        apiError,
        sortedExpenses,
        filteredExpenses,
        uniqueCategories,
        selectedCategory,
        setSelectedCategory,
        categories,
        handleSubmit,
        handleEdit,
        handleCancel,
        handleDelete,
        handleAddNew,
    }
}
