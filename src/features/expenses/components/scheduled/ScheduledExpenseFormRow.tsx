import { Save, X } from 'lucide-react'

import type { Category } from '../../../../types/categories'

interface FormData {
    name: string
    amount: string
    due_day: '1' | '15' | 'none'
    category_id: string
    percentage: string
}

interface ScheduledExpenseFormRowProps {
    formData: FormData
    setFormData: (fn: (prev: FormData) => FormData) => void
    errors: Record<string, string>
    isLoading: boolean
    categories: Category[]
    onSubmit: () => void
    onCancel: () => void
    isNew?: boolean
}

const ScheduledExpenseFormRow = ({
    formData, setFormData, errors, isLoading, categories, onSubmit, onCancel, isNew = false,
}: ScheduledExpenseFormRowProps) => (
    <tr className={`border-b border-secondary-100 dark:border-secondary-700 ${isNew ? 'bg-primary-50/30 dark:bg-primary-900/10' : ''}`}>
        <td className="py-3 px-4">
            <input
                type="text"
                value={formData.name}
                onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${errors.name ? 'border-error' : 'border-secondary-300 dark:border-secondary-600'}`}
                placeholder="Nombre del gasto"
            />
            {errors.name && <p className="text-error text-xs mt-1">{errors.name}</p>}
        </td>
        <td className="py-3 px-4">
            <input
                type="number"
                value={formData.amount}
                onChange={e => setFormData(p => ({ ...p, amount: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${errors.amount ? 'border-error' : 'border-secondary-300 dark:border-secondary-600'}`}
                placeholder="Valor"
            />
            {errors.amount && <p className="text-error text-xs mt-1">{errors.amount}</p>}
        </td>
        <td className="py-3 px-4">
            <select
                value={formData.due_day}
                onChange={e => setFormData(p => ({ ...p, due_day: e.target.value as '1' | '15' | 'none' }))}
                className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-secondary-200 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
                <option value="1">Día 1</option>
                <option value="15">Día 15</option>
                <option value="none">Recurrente</option>
            </select>
        </td>
        <td className="py-3 px-4">
            <select
                value={formData.category_id}
                onChange={e => setFormData(p => ({ ...p, category_id: e.target.value }))}
                className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-secondary-200 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
                <option value="">Sin categoría</option>
                {categories.map(cat => (
                    <option key={cat.id} value={String(cat.id)}>{cat.name}</option>
                ))}
            </select>
        </td>
        <td className="py-3 px-4">
            <input
                type="number"
                min={1}
                max={100}
                value={formData.percentage}
                onChange={e => setFormData(p => ({ ...p, percentage: e.target.value }))}
                className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
        </td>
        <td className="py-3 px-4">
            <div className="flex items-center justify-end space-x-2">
                <button
                    onClick={onSubmit}
                    disabled={isLoading}
                    className="p-2 text-success hover:bg-success/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Save size={16} />
                </button>
                <button
                    onClick={onCancel}
                    disabled={isLoading}
                    className="p-2 text-secondary-500 dark:text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <X size={16} />
                </button>
            </div>
        </td>
    </tr>
)

export default ScheduledExpenseFormRow
