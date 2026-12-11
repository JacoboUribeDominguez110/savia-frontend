import { Plus, Edit2, Trash2, Save, X, TrendingUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { useVariableExpenses } from '../../hooks/useVariableExpenses'
import { decimalFormatter } from '../../../../utils/format'
import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'

import type { VariableExpense } from '../../../../types/expenses'

interface VariableExpensesProps {
    expenses: VariableExpense[]
    setExpenses: React.Dispatch<React.SetStateAction<VariableExpense[]>>
}

const VariableExpenses = ({ expenses, setExpenses }: VariableExpensesProps) => {
    const { t } = useTranslation()
    const {
        isLoading, isAddingNew, editingId,
        formData, setFormData, errors,
        previewTotal, categories,
        handleEdit, handleCancel, handleAddNew,
        handleSubmit, handleEditSubmit, handleDelete,
    } = useVariableExpenses({ expenses, setExpenses })
    const { formatCurrency } = useUserPreferences()

    return (
        <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-6">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                    <div className="bg-accent/10 p-2 rounded-lg">
                        <TrendingUp size={20} className="text-accent-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">{t('expenses.variableBudgets')}</h3>
                        <p className="text-sm text-secondary-600 dark:text-secondary-400">Presupuestos que varían según cantidad</p>
                    </div>
                </div>
                <button
                    onClick={handleAddNew}
                    disabled={isAddingNew || editingId !== null}
                    className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:bg-secondary-300 disabled:cursor-not-allowed"
                >
                    <Plus size={16} />
                    <span>{t('common.add')}</span>
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-secondary-200 dark:border-secondary-700">
                            <th className="text-left py-3 px-4 font-medium text-secondary-700 dark:text-secondary-300">{t('common.name')}</th>
                            <th className="text-left py-3 px-4 font-medium text-secondary-700 dark:text-secondary-300">Categoría</th>
                            <th className="text-left py-3 px-4 font-medium text-secondary-700 dark:text-secondary-300">Valor Unidad</th>
                            <th className="text-left py-3 px-4 font-medium text-secondary-700 dark:text-secondary-300">Cantidad</th>
                            <th className="text-left py-3 px-4 font-medium text-secondary-700 dark:text-secondary-300">Total</th>
                            <th className="text-right py-3 px-4 font-medium text-secondary-700 dark:text-secondary-300">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {expenses.map((expense) =>
                            editingId === expense.id ? (
                                <tr key={expense.id} className="border-b border-secondary-100 dark:border-secondary-700">
                                    <td className="py-3 px-4">
                                        <input type="text" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white ${errors.name ? 'border-error' : 'border-secondary-300 dark:border-secondary-600'}`}
                                            placeholder="Nombre" />
                                        {errors.name && <p className="text-error text-xs mt-1">{errors.name}</p>}
                                    </td>
                                    <td className="py-3 px-4">
                                        <select
                                            value={formData.category_id}
                                            onChange={e => setFormData(p => ({ ...p, category_id: e.target.value }))}
                                            className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                                        >
                                            <option value="">Sin categoría</option>
                                            {categories.map(cat => (
                                                <option key={cat.id} value={String(cat.id)}>{cat.name}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="py-3 px-4">
                                        <input type="number" value={formData.unit_value} onChange={e => setFormData(p => ({ ...p, unit_value: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${errors.unit_value ? 'border-error' : 'border-secondary-300'}`}
                                            placeholder="Valor" />
                                        {errors.unit_value && <p className="text-error text-xs mt-1">{errors.unit_value}</p>}
                                    </td>
                                    <td className="py-3 px-4">
                                        <input type="number" value={formData.quantity} onChange={e => setFormData(p => ({ ...p, quantity: e.target.value }))}
                                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${errors.quantity ? 'border-error' : 'border-secondary-300'}`}
                                            placeholder="Cantidad" />
                                        {errors.quantity && <p className="text-error text-xs mt-1">{errors.quantity}</p>}
                                    </td>
                                    <td className="py-3 px-4">
                                        <div className="px-3 py-2 bg-accent-50 rounded-lg text-accent-700 text-sm font-medium">
                                            {formatCurrency(previewTotal)}
                                        </div>
                                    </td>
                                    <td className="py-3 px-4">
                                        <div className="flex items-center justify-end space-x-2">
                                            <button onClick={handleEditSubmit} disabled={isLoading} className="p-2 text-success hover:bg-success/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                                <Save size={16} />
                                            </button>
                                            <button onClick={handleCancel} disabled={isLoading} className="p-2 text-secondary-500 hover:bg-secondary-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                                <X size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                <tr key={expense.id} className="border-b border-secondary-100 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700/50">
                                    <td className="py-3 px-4 font-medium text-secondary-900 dark:text-white">{expense.name}</td>
                                    <td className="py-3 px-4">
                                        {expense.category_name
                                            ? <span className="px-2 py-1 rounded-full text-xs font-medium bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300">{expense.category_name}</span>
                                            : <span className="text-secondary-400 text-sm">—</span>
                                        }
                                    </td>
                                    <td className="py-3 px-4 text-secondary-700 dark:text-secondary-300">{formatCurrency(parseFloat(expense.unit_value))}</td>
                                    <td className="py-3 px-4 text-secondary-700 dark:text-secondary-300">{expense.quantity || 0}</td>
                                    <td className="py-3 px-4 text-accent-600 font-semibold">
                                        ${decimalFormatter.format((expense.quantity || 0) * Number(expense.unit_value))}
                                    </td>
                                    <td className="py-3 px-4">
                                        <div className="flex items-center justify-end space-x-2">
                                            <button onClick={() => handleEdit(expense)} disabled={isAddingNew || (editingId !== null && editingId !== expense.id)}
                                                className="p-2 text-secondary-500 hover:bg-secondary-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                                <Edit2 size={16} />
                                            </button>
                                            <button onClick={() => handleDelete(expense.id)} disabled={isAddingNew || editingId !== null}
                                                className="p-2 text-error hover:bg-error/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )
                        )}

                        {isAddingNew && (
                            <tr className="border-b border-secondary-100 bg-accent-50/30">
                                <td className="py-3 px-4">
                                    <input type="text" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${errors.name ? 'border-error' : 'border-secondary-300'}`}
                                        placeholder="Nombre del gasto" />
                                    {errors.name && <p className="text-error text-xs mt-1">{errors.name}</p>}
                                </td>
                                <td className="py-3 px-4">
                                    <select
                                        value={formData.category_id}
                                        onChange={e => setFormData(p => ({ ...p, category_id: e.target.value }))}
                                        className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                                    >
                                        <option value="">Sin categoría</option>
                                        {categories.map(cat => (
                                            <option key={cat.id} value={String(cat.id)}>{cat.name}</option>
                                        ))}
                                    </select>
                                </td>
                                <td className="py-3 px-4">
                                    <input type="number" value={formData.unit_value} onChange={e => setFormData(p => ({ ...p, unit_value: e.target.value }))}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${errors.unit_value ? 'border-error' : 'border-secondary-300'}`}
                                        placeholder="Valor unidad" />
                                    {errors.unit_value && <p className="text-error text-xs mt-1">{errors.unit_value}</p>}
                                </td>
                                <td className="py-3 px-4">
                                    <input type="number" value={formData.quantity} onChange={e => setFormData(p => ({ ...p, quantity: e.target.value }))}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${errors.quantity ? 'border-error' : 'border-secondary-300'}`}
                                        placeholder="Cantidad" />
                                    {errors.quantity && <p className="text-error text-xs mt-1">{errors.quantity}</p>}
                                </td>
                                <td className="py-3 px-4">
                                    <div className="px-3 py-2 bg-accent-50 rounded-lg text-accent-700 text-sm font-medium">
                                        {formatCurrency(previewTotal)}
                                    </div>
                                </td>
                                <td className="py-3 px-4">
                                    <div className="flex items-center justify-end space-x-2">
                                        <button onClick={handleSubmit} className="p-2 text-success hover:bg-success/10 rounded-lg transition-colors">
                                            <Save size={16} />
                                        </button>
                                        <button onClick={handleCancel} className="p-2 text-secondary-500 hover:bg-secondary-100 rounded-lg transition-colors">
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
                    <h4 className="text-lg font-medium text-secondary-900 mb-2">No hay presupuestos variables</h4>
                    <p className="text-secondary-600 mb-4">Agrega tu primer presupuesto variable para empezar</p>
                </div>
            )}
        </div>
    )
}

export default VariableExpenses
