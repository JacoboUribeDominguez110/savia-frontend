import { useState } from 'react'

import { Plus, Edit2, Trash2, Save, X, Calendar } from 'lucide-react'

import { useDispatch } from 'react-redux'
import { addScheduledExpenseCategory, updateScheduledExpenseCategory } from '../../store/slices/categoriesSlice'

import { useToast } from '../../hooks/useToast'

import webServices from '../../utils/webservices'
import { decimalFormatter } from '../../utils/format'

import type { ScheduledExpense } from '../../types/expenses'

interface ScheduledExpensesProps {
  expenses: ScheduledExpense[]
  setExpenses: (expenses: ScheduledExpense[]) => void
}

const ScheduledExpenses = ({ expenses, setExpenses }: ScheduledExpensesProps) => {

  const dispatch = useDispatch();

  const { showSuccess, showError } = useToast()

  const [isAddingNew, setIsAddingNew] = useState(false)
  const [editingId, setEditingId] = useState<string | number | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    due_day: '1' as '1' | '15'
  })
  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const [isLoading, setIsLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {}

    if (!formData.name.trim()) {
      newErrors.name = 'El nombre es requerido'
    }

    if (!formData.amount || isNaN(Number(formData.amount)) || Number(formData.amount) <= 0) {
      newErrors.amount = 'El valor debe ser un número mayor a 0'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const updateScheduledExpense = async (id: string | number) => {
    try {
      setIsLoading(true)
      setApiError(null)

      const response = await webServices.SetData<{
        success: boolean
        data: ScheduledExpense
        message: string
      }>({
        endpoint: `/api/expenses/scheduled/${id}`,
        method: 'PATCH',
        data: {
          name: formData.name.trim(),
          amount: Number(formData.amount),
          due_day: formData.due_day === '1' ? 1 : 15
        }
      })

      if (response.success) {
        const oldExpense = expenses.find((expense) => expense.id === id)
        if (!oldExpense) throw new Error('Updated expense not found');

        const newExpense = {
          ...oldExpense,
          name: response.data.name,
          amount: response.data.amount,
          due_day: response.data.due_day
        }

        setExpenses(expenses.map(expense => expense.id === id ? newExpense : expense))
        dispatch(updateScheduledExpenseCategory(newExpense));
        setEditingId(null)
        resetForm()
      } else {
        setApiError('Error al actualizar el gasto programado')
      }
    } catch (error) {
      console.error('Error updating scheduled expense:', error)
      setApiError(error instanceof Error ? error.message : 'Error desconocido al actualizar')
    } finally {
      setIsLoading(false)
    }
  }

  const createScheduledExpense = async (newExpense: ScheduledExpense) => {
    try {
      setIsLoading(true)
      setApiError(null)

      const response = await webServices.SetData<{
        success: boolean
        data: ScheduledExpense
        message: string
      }>({
        endpoint: `/api/expenses/scheduled`,
        method: 'POST',
        data: {
          name: newExpense.name,
          amount: Number(newExpense.amount),
          due_day: newExpense.due_day.toString() === '1' ? 1 : 15,
          user_id: '1bc12aed-a38b-468a-8fd7-a4247a087b20',
          category_id: 1
        }
      })

      if (response.success) {

        const updatedExpense = {
          ...newExpense,
          id: response.data.id,
          user_id: response.data.user_id,
          category_id: response.data.category_id,
          category_color: response.data.category_color,
          is_active: response.data.is_active,
          created_at: response.data.created_at,
          updated_at: response.data.updated_at,
        }

        setExpenses([...expenses, updatedExpense])
        dispatch(addScheduledExpenseCategory(updatedExpense));
        setIsAddingNew(false)
        resetForm()
      } else {
        setApiError('Error al actualizar el gasto programado')
      }
    } catch (error) {
      console.error('Error updating scheduled expense:', error)
      setApiError(error instanceof Error ? error.message : 'Error desconocido al actualizar')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    if (editingId) {
      await updateScheduledExpense(editingId)
    } else {
      const newExpense: ScheduledExpense = {
        id: Date.now(),
        name: formData.name.trim(),
        amount: formData.amount,
        due_day: formData.due_day === '1' ? 1 : 15,
        category_color: '',
        expense_type_id: 1,
        expense_type_name: 'Programado',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      await createScheduledExpense(newExpense);
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      amount: '',
      due_day: '1'
    })
    setErrors({})
  }

  const handleEdit = (expense: ScheduledExpense) => {
    setEditingId(expense.id)
    setFormData({
      name: expense.name,
      amount: expense.amount,
      due_day: expense.due_day.toString() as '1' | '15'
    })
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

      await webServices.SetData<{ success: boolean; message: string }>({
        endpoint: `/api/expenses/scheduled/${id}`,
        method: 'DELETE',
      })

      setExpenses(expenses.filter(expense => expense.id !== id))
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

  const sortExpensesByName = () => {
    return [...expenses].sort((a, b) => a.name.localeCompare(b.name, 'es'))
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="bg-info/10 p-2 rounded-lg">
            <Calendar size={20} className="text-info" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-secondary-900">Gastos Programados</h3>
            <p className="text-sm text-secondary-600">Gastos fijos con fechas de vencimiento</p>
          </div>
        </div>
        <button
          onClick={handleAddNew}
          disabled={isAddingNew || editingId !== null || isLoading}
          className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:bg-secondary-300 disabled:cursor-not-allowed"
        >
          <Plus size={16} />
          <span>Agregar</span>
        </button>
      </div>

      {apiError && (
        <div className="mb-4 p-4 bg-error/10 border border-error/20 rounded-lg">
          <p className="text-error text-sm">{apiError}</p>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-secondary-200">
              <th className="text-left py-3 px-4 font-medium text-secondary-700">Nombre</th>
              <th className="text-left py-3 px-4 font-medium text-secondary-700">Valor</th>
              <th className="text-left py-3 px-4 font-medium text-secondary-700">Vencimiento</th>
              <th className="text-left py-3 px-4 font-medium text-secondary-700">Tipo</th>
              <th className="text-right py-3 px-4 font-medium text-secondary-700">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {sortExpensesByName().map((expense) => (
              <tr key={expense.id} className="border-b border-secondary-100 hover:bg-secondary-50">
                {editingId === expense.id ? (
                  <>
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${errors.name ? 'border-error' : 'border-secondary-300'
                          }`}
                        placeholder="Nombre del gasto"
                      />
                      {errors.name && <p className="text-error text-xs mt-1">{errors.name}</p>}
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="number"
                        value={formData.amount}
                        onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${errors.amount ? 'border-error' : 'border-secondary-300'
                          }`}
                        placeholder="Valor"
                      />
                      {errors.amount && <p className="text-error text-xs mt-1">{errors.amount}</p>}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={formData.due_day}
                        onChange={(e) => setFormData(prev => ({ ...prev, due_day: e.target.value as '1' | '15' }))}
                        className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      >
                        <option value="1">Día 1</option>
                        <option value="15">Día 15</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-secondary-700">🤝 Compartido</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={handleSubmit}
                          disabled={isLoading}
                          className="p-2 text-success hover:bg-success/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Save size={16} />
                        </button>
                        <button
                          onClick={handleCancel}
                          disabled={isLoading}
                          className="p-2 text-secondary-500 hover:bg-secondary-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="py-3 px-4 font-medium text-secondary-900">{expense.name}</td>
                    <td className="py-3 px-4 text-secondary-700">${decimalFormatter.format(Number(expense.amount))}</td>
                    <td className="py-3 px-4 text-secondary-700">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${expense.due_day === 1
                        ? 'bg-primary-100 text-primary-700'
                        : 'bg-accent-100 text-accent-700'
                        }`}>
                        Día {expense.due_day}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-secondary-700">🤝 Compartido</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleEdit(expense)}
                          disabled={isAddingNew || (editingId !== null && editingId !== expense.id) || isLoading}
                          className="p-2 text-secondary-500 hover:bg-secondary-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(expense.id)}
                          disabled={isAddingNew || editingId !== null || isLoading}
                          className="p-2 text-error hover:bg-error/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
            {isAddingNew && (
              <tr className="border-b border-secondary-100 bg-primary-50/30">
                <td className="py-3 px-4">
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${errors.name ? 'border-error' : 'border-secondary-300'
                      }`}
                    placeholder="Nombre del gasto"
                  />
                  {errors.name && <p className="text-error text-xs mt-1">{errors.name}</p>}
                </td>
                <td className="py-3 px-4">
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${errors.amount ? 'border-error' : 'border-secondary-300'
                      }`}
                    placeholder="Valor"
                  />
                  {errors.amount && <p className="text-error text-xs mt-1">{errors.amount}</p>}
                </td>
                <td className="py-3 px-4">
                  <select
                    value={formData.due_day}
                    onChange={(e) => setFormData(prev => ({ ...prev, due_day: e.target.value as '1' | '15' }))}
                    className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="1">Día 1</option>
                    <option value="15">Día 15</option>
                  </select>
                </td>
                <td className="py-3 px-4 text-secondary-700">🤝 Compartido</td>
                <td className="py-3 px-4">
                  <div className="flex items-center justify-end space-x-2">
                    <button
                      onClick={handleSubmit}
                      disabled={isLoading}
                      className="p-2 text-success hover:bg-success/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Save size={16} />
                    </button>
                    <button
                      onClick={handleCancel}
                      disabled={isLoading}
                      className="p-2 text-secondary-500 hover:bg-secondary-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {expenses.length === 0 && !isAddingNew && (
        <div className="text-center py-12">
          <Calendar size={48} className="mx-auto text-secondary-300 mb-4" />
          <h4 className="text-lg font-medium text-secondary-900 mb-2">No hay gastos programados</h4>
          <p className="text-secondary-600 mb-4">Agrega tu primer gasto programado para empezar</p>
        </div>
      )}
    </div>
  )
}

export default ScheduledExpenses