import { useState } from 'react'
import { Plus, Edit2, Trash2, Save, X, TrendingUp } from 'lucide-react'
import type { VariableExpense } from '../../types/expenses'

interface VariableExpensesProps {
  expenses: VariableExpense[]
  setExpenses: React.Dispatch<React.SetStateAction<VariableExpense[]>>
}

const VariableExpenses = ({ expenses, setExpenses }: VariableExpensesProps) => {
  const [isAddingNew, setIsAddingNew] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    unit_value: '',
    personas: '',
    cantidadPersonas: ''
  })
  const [errors, setErrors] = useState<{[key: string]: string}>({})

  console.log(expenses)

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {}
    
    if (!formData.name.trim()) {
      newErrors.name = 'El nombre es requerido'
    }
    
    if (!formData.unit_value || isNaN(Number(formData.unit_value)) || Number(formData.unit_value) <= 0) {
      newErrors.unit_value = 'El valor unidad debe ser un número mayor a 0'
    }
    
    if (!formData.personas.trim()) {
      newErrors.personas = 'Las personas son requeridas'
    }
    
    if (!formData.cantidadPersonas || isNaN(Number(formData.cantidadPersonas)) || Number(formData.cantidadPersonas) <= 0) {
      newErrors.cantidadPersonas = 'La cantidad de personas debe ser un número mayor a 0'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const calculateFields = (valorUnidad: number, cantidadPersonas: number) => {
    const cantidad = cantidadPersonas // In this context, cantidad = cantidadPersonas
    const total = cantidad * valorUnidad
    return { cantidad, total }
  }

  const handleSubmit = () => {
    if (!validateForm()) return

    const unit_value = Number(formData.unit_value)
    const cantidadPersonas = Number(formData.cantidadPersonas)
    const { cantidad, total } = calculateFields(unit_value, cantidadPersonas)

    const newExpense: VariableExpense = {
      id: editingId || Date.now(),
      name: formData.name.trim(),
      unit_value: formData.unit_value,
      quantity: cantidad,
      category_color: '',
      total: total.toString(),
      expense_date: new Date().toISOString(),
      description: formData.name.trim(),
      created_at: new Date().toISOString(),
      expense_type_name: 'Variable',
      expense_type: 'variable',
      personas: formData.personas.trim(),
      cantidadPersonas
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

  const resetForm = () => {
    setFormData({
      name: '',
      unit_value: '',
      personas: '',
      cantidadPersonas: ''
    })
    setErrors({})
  }

  const handleEdit = (expense: VariableExpense) => {
    setEditingId(expense.id)
    setFormData({
      name: expense.name,
      unit_value: expense.unit_value,
      personas: expense.personas,
      cantidadPersonas: expense.cantidadPersonas.toString()
    })
    setIsAddingNew(false)
  }

  const handleCancel = () => {
    setEditingId(null)
    setIsAddingNew(false)
    resetForm()
  }

  const handleDelete = (id: number) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este gasto?')) {
      setExpenses(prev => prev.filter(expense => expense.id !== id))
    }
  }

  const handleAddNew = () => {
    setIsAddingNew(true)
    setEditingId(null)
    resetForm()
  }

  const getPreviewValues = () => {
    if (formData.unit_value && formData.cantidadPersonas && 
        !isNaN(Number(formData.unit_value)) && !isNaN(Number(formData.cantidadPersonas))) {
      return calculateFields(Number(formData.unit_value), Number(formData.cantidadPersonas))
    }
    return { cantidad: 0, total: 0 }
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
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                          errors.name ? 'border-error' : 'border-secondary-300'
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
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                          errors.unit_value ? 'border-error' : 'border-secondary-300'
                        }`}
                        placeholder="Valor"
                      />
                      {errors.unit_value && <p className="text-error text-xs mt-1">{errors.unit_value}</p>}
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        value={formData.personas}
                        onChange={(e) => setFormData(prev => ({ ...prev, personas: e.target.value }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                          errors.personas ? 'border-error' : 'border-secondary-300'
                        }`}
                        placeholder="Personas"
                      />
                      {errors.personas && <p className="text-error text-xs mt-1">{errors.personas}</p>}
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="number"
                        value={formData.cantidadPersonas}
                        onChange={(e) => setFormData(prev => ({ ...prev, cantidadPersonas: e.target.value }))}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                          errors.cantidadPersonas ? 'border-error' : 'border-secondary-300'
                        }`}
                        placeholder="Cantidad"
                      />
                      {errors.cantidadPersonas && <p className="text-error text-xs mt-1">{errors.cantidadPersonas}</p>}
                    </td>
                    <td className="py-3 px-4">
                      <div className="px-3 py-2 bg-secondary-50 rounded-lg text-secondary-700 text-sm">
                        {previewValues.cantidad}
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
                  </>
                ) : (
                  <>
                    <td className="py-3 px-4 font-medium text-secondary-900">{expense.name}</td>
                    <td className="py-3 px-4 text-secondary-700">${parseFloat(expense.unit_value).toLocaleString()}</td>
                    <td className="py-3 px-4 text-secondary-700">
                      <span className="px-2 py-1 bg-secondary-100 rounded-full text-xs font-medium text-secondary-700">
                        {expense.personas}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-secondary-700">{expense.cantidadPersonas}</td>
                    <td className="py-3 px-4 text-secondary-700 font-medium">0</td>
                    {/* <td className="py-3 px-4 text-secondary-700 font-medium">{expense.quantity}</td> */}
                    <td className="py-3 px-4 text-accent-600 font-semibold">0</td>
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
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                      errors.name ? 'border-error' : 'border-secondary-300'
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
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                      errors.unit_value ? 'border-error' : 'border-secondary-300'
                    }`}
                    placeholder="Valor unidad"
                  />
                  {errors.unit_value && <p className="text-error text-xs mt-1">{errors.unit_value}</p>}
                </td>
                <td className="py-3 px-4">
                  <input
                    type="text"
                    value={formData.personas}
                    onChange={(e) => setFormData(prev => ({ ...prev, personas: e.target.value }))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                      errors.personas ? 'border-error' : 'border-secondary-300'
                    }`}
                    placeholder="ej: Jako, Yuri, Ambos"
                  />
                  {errors.personas && <p className="text-error text-xs mt-1">{errors.personas}</p>}
                </td>
                <td className="py-3 px-4">
                  <input
                    type="number"
                    value={formData.cantidadPersonas}
                    onChange={(e) => setFormData(prev => ({ ...prev, cantidadPersonas: e.target.value }))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                      errors.cantidadPersonas ? 'border-error' : 'border-secondary-300'
                    }`}
                    placeholder="Cantidad"
                  />
                  {errors.cantidadPersonas && <p className="text-error text-xs mt-1">{errors.cantidadPersonas}</p>}
                </td>
                <td className="py-3 px-4">
                  <div className="px-3 py-2 bg-secondary-50 rounded-lg text-secondary-700 text-sm">
                    {previewValues.cantidad}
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
    </div>
  )
}

export default VariableExpenses