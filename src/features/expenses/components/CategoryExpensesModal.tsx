import { X, Repeat, Calendar, DollarSign } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import type { CategoryDisplayItem } from '../api/expenses.adapter'
import type { CategoryExpenseItem } from '../../../types/expenses'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'

const TYPE_CONFIG: Record<CategoryExpenseItem['type'], {
    icon: typeof Calendar
    badge: string
    iconBg: string
    label: string
}> = {
    scheduled: { icon: Calendar,   badge: 'bg-blue-50 text-blue-600 border-blue-200',          iconBg: 'bg-blue-100 text-blue-600',    label: 'Programado' },
    variable:  { icon: DollarSign, badge: 'bg-accent-50 text-accent-600 border-accent-200',    iconBg: 'bg-accent-100 text-accent-600', label: 'Variable' },
}

interface CategoryExpensesModalProps {
    category: CategoryDisplayItem
    onClose: () => void
}

const CategoryExpensesModal = ({ category, onClose }: CategoryExpensesModalProps) => {
    const { t } = useTranslation()
    const { formatCurrency } = useUserPreferences()
    const Icon = category.icon
    const { expenses } = category

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

            <div
                className="relative w-full max-w-md bg-white dark:bg-secondary-800 rounded-2xl shadow-xl overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className={`${category.bgColor} px-6 py-5`}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-white/60">
                                <Icon size={20} className={category.color} />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-secondary-900">{category.name}</h2>
                                <p className="text-sm text-secondary-500">{expenses.length} gasto{expenses.length !== 1 ? 's' : ''} registrado{expenses.length !== 1 ? 's' : ''}</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-xl hover:bg-white/60 transition-colors text-secondary-500"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* Stats row */}
                    <div className="flex gap-4 mt-4">
                        <div className="flex-1 bg-white/60 rounded-xl px-4 py-2.5">
                            <p className="text-xs text-secondary-500 mb-0.5">Total mensual</p>
                            <p className="text-base font-bold text-secondary-900">
                                {formatCurrency(category.total)}
                            </p>
                        </div>
                        <div className="flex-1 bg-white/60 rounded-xl px-4 py-2.5">
                            <p className="text-xs text-secondary-500 mb-0.5">Del total de gastos</p>
                            <p className={`text-base font-bold ${category.color}`}>
                                {category.percentage.toFixed(1)}%
                            </p>
                        </div>
                    </div>
                </div>

                {/* Expense list */}
                <div className="px-6 py-4 max-h-80 overflow-y-auto space-y-2">
                    {expenses.length === 0 ? (
                        <div className="text-center py-8">
                            <Repeat size={32} className="mx-auto text-secondary-300 mb-2" />
                            <p className="text-sm text-secondary-400">Sin gastos registrados</p>
                        </div>
                    ) : (
                        expenses.map((expense, index) => {
                            const config = TYPE_CONFIG[expense.type]
                            const TypeIcon = config.icon
                            return (
                                <div
                                    key={index}
                                    className="flex items-center gap-3 p-3 rounded-xl border border-secondary-100 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-colors"
                                >
                                    <div className={`p-2 rounded-lg flex-shrink-0 ${config.iconBg}`}>
                                        <TypeIcon size={14} />
                                    </div>
                                    <p className="flex-1 text-sm font-medium text-secondary-900 dark:text-white truncate">{expense.name}</p>
                                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border flex-shrink-0 ${config.badge}`}>
                                        {config.label}
                                    </span>
                                    <p className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 flex-shrink-0">
                                        {formatCurrency(expense.value)}
                                    </p>
                                </div>
                            )
                        })
                    )}
                </div>

                <div className="px-6 py-4 border-t border-secondary-100 dark:border-secondary-700 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-secondary-600 dark:text-secondary-300 hover:text-secondary-900 dark:hover:text-white hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-xl transition-colors"
                    >
                        {t('common.close')}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default CategoryExpensesModal
