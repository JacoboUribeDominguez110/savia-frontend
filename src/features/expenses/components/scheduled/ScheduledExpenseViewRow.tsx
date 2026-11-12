import { Edit2, Trash2 } from 'lucide-react'

import { decimalFormatter } from '../../../../utils/format'

import type { ScheduledExpense } from '../../../../types/expenses'

interface ScheduledExpenseViewRowProps {
    expense: ScheduledExpense
    isLoading: boolean
    isAddingNew: boolean
    editingId: string | number | null
    onEdit: (expense: ScheduledExpense) => void
    onDelete: (id: number) => void
}

const ScheduledExpenseViewRow = ({ expense, isLoading, isAddingNew, editingId, onEdit, onDelete }: ScheduledExpenseViewRowProps) => (
    <tr className="border-b border-secondary-100 hover:bg-secondary-50">
        <td className="py-3 px-4 font-medium text-secondary-900">{expense.name}</td>
        <td className="py-3 px-4 text-secondary-700">${decimalFormatter.format(Number(expense.amount))}</td>
        <td className="py-3 px-4 text-secondary-700">
            {expense.due_day == null ? (
                <span className="px-2 py-1 rounded-full text-xs font-medium bg-secondary-100 text-secondary-500">
                    Recurrente
                </span>
            ) : (
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${expense.due_day === 1 ? 'bg-primary-100 text-primary-700' : 'bg-accent-100 text-accent-700'}`}>
                    Día {expense.due_day}
                </span>
            )}
        </td>
        <td className="py-3 px-4">
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-secondary-100 text-secondary-600">
                {expense.expense_type_name}
            </span>
        </td>
        <td className="py-3 px-4 text-secondary-700">{expense.percentage}%</td>
        <td className="py-3 px-4">
            <div className="flex items-center justify-end space-x-2">
                <button
                    onClick={() => onEdit(expense)}
                    disabled={isAddingNew || (editingId !== null && editingId !== expense.id) || isLoading}
                    className="p-2 text-secondary-500 hover:bg-secondary-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Edit2 size={16} />
                </button>
                <button
                    onClick={() => onDelete(expense.id)}
                    disabled={isAddingNew || editingId !== null || isLoading}
                    className="p-2 text-error hover:bg-error/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Trash2 size={16} />
                </button>
            </div>
        </td>
    </tr>
)

export default ScheduledExpenseViewRow
