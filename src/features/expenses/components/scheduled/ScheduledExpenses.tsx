import { Plus, Calendar } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { useScheduledExpenses } from '../../hooks/useScheduledExpenses'
import ScheduledExpenseFormRow from './ScheduledExpenseFormRow'
import ScheduledExpenseViewRow from './ScheduledExpenseViewRow'

import type { ScheduledExpense } from '../../../../types/expenses'

interface ScheduledExpensesProps {
    expenses: ScheduledExpense[]
    setExpenses: (expenses: ScheduledExpense[]) => void
    monthYear: string
}

const ScheduledExpenses = ({ expenses, setExpenses, monthYear }: ScheduledExpensesProps) => {
    const { t } = useTranslation()
    const {
        isAddingNew, editingId, formData, setFormData, errors,
        isLoading, apiError, filteredExpenses, uniqueCategories,
        selectedCategory, setSelectedCategory, categories,
        handleSubmit, handleEdit, handleCancel, handleDelete, handleAddNew,
    } = useScheduledExpenses({ expenses, setExpenses })

    const formRowProps = { formData, setFormData, errors, isLoading, categories, onSubmit: handleSubmit, onCancel: handleCancel }

    return (
        <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-6">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                    <div className="bg-info/10 p-2 rounded-lg">
                        <Calendar size={20} className="text-info" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">{t('expenses.scheduledBudgets')}</h3>
                        <p className="text-sm text-secondary-600 dark:text-secondary-400">Presupuestos fijos con fechas de vencimiento</p>
                    </div>
                </div>
                <button
                    onClick={handleAddNew}
                    disabled={isAddingNew || editingId !== null || isLoading}
                    className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:bg-secondary-300 disabled:cursor-not-allowed"
                >
                    <Plus size={16} />
                    <span>{t('common.add')}</span>
                </button>
            </div>

            {uniqueCategories.length > 1 && (
                <div className="flex items-center gap-2 flex-wrap mb-4">
                    <button
                        onClick={() => setSelectedCategory(null)}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                            selectedCategory === null
                                ? 'bg-primary-600 text-white'
                                : 'bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300 hover:bg-secondary-200 dark:hover:bg-secondary-600'
                        }`}
                    >
                        Todos
                    </button>
                    {uniqueCategories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
                            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                                selectedCategory === cat
                                    ? 'bg-primary-600 text-white'
                                    : 'bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300 hover:bg-secondary-200 dark:hover:bg-secondary-600'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            )}

            {apiError && (
                <div className="mb-4 p-4 bg-error/10 border border-error/20 rounded-lg">
                    <p className="text-error text-sm">{apiError}</p>
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-secondary-200 dark:border-secondary-700">
                            <th className="text-left py-3 px-4 font-medium text-secondary-700 dark:text-secondary-300">{t('common.name')}</th>
                            <th className="text-left py-3 px-4 font-medium text-secondary-700 dark:text-secondary-300">Valor</th>
                            <th className="text-left py-3 px-4 font-medium text-secondary-700 dark:text-secondary-300">Vencimiento / Último pago</th>
                            <th className="text-left py-3 px-4 font-medium text-secondary-700 dark:text-secondary-300">Categoría</th>
                            <th className="text-left py-3 px-4 font-medium text-secondary-700 dark:text-secondary-300">Porcentaje</th>
                            <th className="text-right py-3 px-4 font-medium text-secondary-700 dark:text-secondary-300">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredExpenses.map((expense) =>
                            editingId === expense.id ? (
                                <ScheduledExpenseFormRow key={expense.id} {...formRowProps} />
                            ) : (
                                <ScheduledExpenseViewRow
                                    key={expense.id}
                                    expense={expense}
                                    isLoading={isLoading}
                                    isAddingNew={isAddingNew}
                                    editingId={editingId}
                                    monthYear={monthYear}
                                    onEdit={handleEdit}
                                    onDelete={handleDelete}
                                />
                            )
                        )}

                        {isAddingNew && <ScheduledExpenseFormRow {...formRowProps} isNew />}
                    </tbody>
                </table>
            </div>

            {expenses.length === 0 && !isAddingNew && (
                <div className="text-center py-12">
                    <Calendar size={48} className="mx-auto text-secondary-300 mb-4" />
                    <h4 className="text-lg font-medium text-secondary-900 mb-2">No hay presupuestos programados</h4>
                    <p className="text-secondary-600 mb-4">Agrega tu primer presupuesto programado para empezar</p>
                </div>
            )}
        </div>
    )
}

export default ScheduledExpenses
