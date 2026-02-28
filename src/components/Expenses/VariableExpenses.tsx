import { useState } from 'react'

import { Plus, Edit2, Trash2, Save, X, TrendingUp, Users, UserCircle2 } from 'lucide-react'

import { useToast } from '../../hooks/useToast'

import Modal from '../shared/modal/Modal'

import { decimalFormatter } from '../../utils/format'
import webServices from '../../utils/webservices'
import { hasErrors } from '../../utils/form/common-validations'

import type { VariableExpense } from '../../types/expenses'
import { getCreateVariableExpenseErrors } from '../../utils/form/variable-validations'

interface VariableExpensesProps {
  expenses: VariableExpense[]
  setExpenses: React.Dispatch<React.SetStateAction<VariableExpense[]>>
}

const VariableExpenses = ({ expenses, setExpenses }: VariableExpensesProps) => {
  const { showSuccess, showError } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [personsModal, setPersonsModal] = useState<{ isOpen: boolean; persons: string[]; expenseName: string }>({
    isOpen: false,
    persons: [],
    expenseName: '',
  })
  const [isAddingNew, setIsAddingNew] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    unit_value: '',
    personas: '',
    quantity: ''
  })
  const [errors, setErrors] = useState<{ [key: string]: string }>({})

  const calculateAllocationFields = (unit_value: number, quantity: number) => {
    const total = quantity * unit_value
    return { quantity, total }
  }

  const handleSubmit = () => {

    const errors = getCreateVariableExpenseErrors(formData)
    setErrors(errors)

    if (hasErrors(errors)) return

    const unit_value = Number(formData.unit_value)
    const quantity = Number(formData.quantity)
    const { total } = calculateAllocationFields(unit_value, quantity)

    const newExpense: VariableExpense = {
      id: editingId || Date.now(),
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
      personas: formData.personas.trim(),
      participants: [],
    }

    if (editingId) {
      setExpenses(prev => prev.map(expense =>
        expense.id === editingId ? newExpense : expense
      ))
      setEditingId(null)
    } else {
      setExpenses(prev => [...prev, newExpense])
      setIsAddingNew(false)
    }

    resetForm()
  }

  const handleEditSubmit = async () => {


    const errors = getCreateVariableExpenseErrors(formData)
    setErrors(errors)

    if (hasErrors(errors) || !editingId) return

    const unit_value = Number(formData.unit_value)
    const quantity = Number(formData.quantity)
    const total = quantity * unit_value;

    const newExpense: VariableExpense = {
      id: editingId,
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
    }

    try {
      setIsLoading(true)

      await webServices.SetData<{ success: boolean; message: string }>({
        endpoint: `/api/expenses/variable/${editingId}`,
        data: {
          name: newExpense.name,
          unit_value: Number(newExpense.unit_value),
          quantity: Number(quantity)
        },
        method: 'PATCH',
      })

      setExpenses(prev => prev.map(expense =>
        expense.id === editingId ? newExpense : expense
      ))
      setEditingId(null)
      resetForm()
      showSuccess('Eliminado', 'Gasto eliminado exitosamente')
    } catch {
      showError('Error', 'Ocurrió un error inesperado al eliminar el gasto')
    } finally {
      setIsLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      unit_value: '',
      personas: '',
      quantity: ''
    })
    setErrors({})
  }

  const handleEdit = (expense: VariableExpense) => {
    setEditingId(expense.id)
    setFormData({
      name: expense.name,
      unit_value: expense.unit_value,
      personas: expense.personas,
      quantity: expense.quantity.toString()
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
        endpoint: `/api/expenses/variable/${id}`,
        method: 'DELETE',
      })

      setExpenses(prev => prev.filter(expense => expense.id !== id))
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

  const getPreviewValues = () => {
    if (formData.unit_value && formData.quantity &&
      !isNaN(Number(formData.unit_value)) && !isNaN(Number(formData.quantity))) {
      return calculateAllocationFields(Number(formData.unit_value), Number(formData.quantity))
    }
    return { quantity: 0, total: 0 }
  }

  const previewValues = getPreviewValues()

  return (
    <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="bg-accent/10 p-2 rounded-lg">
            <TrendingUp size={20} className="text-accent-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-secondary-900">Gastos Variables</h3>
            <p className="text-sm text-secondary-600">Gastos que varían según cantidad y personas</p>
          </div>
        </div>
        <button
          onClick={handleAddNew}
          disabled={isAddingNew || editingId !== null}
          className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:bg-secondary-300 disabled:cursor-not-allowed"
        >
          <Plus size={16} />
          <span>Agregar</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-secondary-200">
              <th className="text-left py-3 px-4 font-medium text-secondary-700">Nombre</th>
              <th className="text-left py-3 px-4 font-medium text-secondary-700">Valor Unidad</th>
              <th className="text-left py-3 px-4 font-medium text-secondary-700">Personas</th>
              <th className="text-left py-3 px-4 font-medium text-secondary-700">Cant. por persona</th>
              <th className="text-left py-3 px-4 font-medium text-secondary-700">Cantidad</th>
              <th className="text-left py-3 px-4 font-medium text-secondary-700">Total</th>
              <th className="text-right py-3 px-4 font-medium text-secondary-700">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((expense) => (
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
                        placeholder="Nombre"
                      />
                      {errors.name && <p className="text-error text-xs mt-1">{errors.name}</p>}
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="number"
                        value={formData.unit_value}
                        onChange={(e) => setFormData(prev => ({ ...prev, unit_value: e.target.value }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${errors.unit_value ? 'border-error' : 'border-secondary-300'
                          }`}
                        placeholder="Valor"
                      />
                      {errors.unit_value && <p className="text-error text-xs mt-1">{errors.unit_value}</p>}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => setPersonsModal({
                          isOpen: true,
                          persons: expense.participants.map(p => p.participant_name),
                          expenseName: expense.name,
                        })}
                        disabled={isAddingNew || editingId !== null}
                        className="p-2 text-secondary-500 hover:bg-secondary-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Users size={16} />
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="number"
                        value={formData.quantity}
                        onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${errors.quantity ? 'border-error' : 'border-secondary-300'
                          }`}
                        placeholder="Cantidad"
                      />
                      {errors.quantity && <p className="text-error text-xs mt-1">{errors.quantity}</p>}
                    </td>
                    <td className="py-3 px-4">
                      <div className="px-3 py-2 bg-secondary-50 rounded-lg text-secondary-700 text-sm">
                        {previewValues.quantity}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="px-3 py-2 bg-accent-50 rounded-lg text-accent-700 text-sm font-medium">
                        ${previewValues.total.toLocaleString()}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={handleEditSubmit}
                          className="p-2 text-success hover:bg-success/10 rounded-lg transition-colors"
                        >
                          <Save size={16} />
                        </button>
                        <button
                          onClick={handleCancel}
                          className="p-2 text-secondary-500 hover:bg-secondary-100 rounded-lg transition-colors"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="py-3 px-4 font-medium text-secondary-900">{expense.name}</td>
                    <td className="py-3 px-4 text-secondary-700">${parseFloat(expense.unit_value).toLocaleString()}</td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => setPersonsModal({
                          isOpen: true,
                          persons: expense.participants.map(p => p.participant_name),
                          expenseName: expense.name,
                        })}
                        disabled={isAddingNew || editingId !== null}
                        className="p-2 text-secondary-500 hover:bg-secondary-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Users size={16} />
                      </button>
                    </td>
                    <td className="py-3 px-4 text-secondary-700">{expense.quantity || 0}</td>
                    <td className="py-3 px-4 text-secondary-700 font-medium">{(expense.quantity || 0) * expense.participants.length}</td>
                    {/* <td className="py-3 px-4 text-secondary-700 font-medium">{expense.quantity}</td> */}
                    <td className="py-3 px-4 text-accent-600 font-semibold">$ {decimalFormatter.format((expense.quantity || 0) * expense.participants.length * Number(expense.unit_value))}</td>
                    {/* <td className="py-3 px-4 text-accent-600 font-semibold">${parseFloat(expense.total || '0').toLocaleString()}</td> */}
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleEdit(expense)}
                          disabled={isAddingNew || (editingId !== null && editingId !== expense.id)}
                          className="p-2 text-secondary-500 hover:bg-secondary-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(expense.id)}
                          disabled={isAddingNew || editingId !== null}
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
              <tr className="border-b border-secondary-100 bg-accent-50/30">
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
                    value={formData.unit_value}
                    onChange={(e) => setFormData(prev => ({ ...prev, unit_value: e.target.value }))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${errors.unit_value ? 'border-error' : 'border-secondary-300'
                      }`}
                    placeholder="Valor unidad"
                  />
                  {errors.unit_value && <p className="text-error text-xs mt-1">{errors.unit_value}</p>}
                </td>
                <td className="py-3 px-4">
                  <button
                    onClick={() => null}
                    disabled={isAddingNew}
                    className="p-2 text-secondary-500 hover:bg-secondary-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Users size={16} />
                  </button>
                </td>
                <td className="py-3 px-4">
                  <input
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${errors.quantity ? 'border-error' : 'border-secondary-300'
                      }`}
                    placeholder="Cantidad"
                  />
                  {errors.quantity && <p className="text-error text-xs mt-1">{errors.quantity}</p>}
                </td>
                <td className="py-3 px-4">
                  <div className="px-3 py-2 bg-secondary-50 rounded-lg text-secondary-700 text-sm">
                    {previewValues.quantity}
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div className="px-3 py-2 bg-accent-50 rounded-lg text-accent-700 text-sm font-medium">
                    ${previewValues.total.toLocaleString()}
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center justify-end space-x-2">
                    <button
                      onClick={handleSubmit}
                      className="p-2 text-success hover:bg-success/10 rounded-lg transition-colors"
                    >
                      <Save size={16} />
                    </button>
                    <button
                      onClick={handleCancel}
                      className="p-2 text-secondary-500 hover:bg-secondary-100 rounded-lg transition-colors"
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
          <TrendingUp size={48} className="mx-auto text-secondary-300 mb-4" />
          <h4 className="text-lg font-medium text-secondary-900 mb-2">No hay gastos variables</h4>
          <p className="text-secondary-600 mb-4">Agrega tu primer gasto variable para empezar</p>
        </div>
      )}

      <Modal
        isOpen={personsModal.isOpen}
        onClose={() => setPersonsModal(prev => ({ ...prev, isOpen: false }))}
        title={`Personas — ${personsModal.expenseName}`}
      >
        {personsModal.persons.length === 0 ? (
          <p className="text-sm text-secondary-500 text-center py-4">Sin personas registradas</p>
        ) : (
          <ul className="space-y-2">
            {personsModal.persons.map((person, index) => (
              <li
                key={index}
                className="flex items-center space-x-3 px-3 py-2.5 rounded-xl bg-secondary-50 hover:bg-secondary-100 transition-colors"
              >
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-100 text-primary-600 shrink-0">
                  <UserCircle2 size={18} />
                </div>
                <span className="text-sm font-medium text-secondary-800">{person}</span>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </div>
  )
}

export default VariableExpenses