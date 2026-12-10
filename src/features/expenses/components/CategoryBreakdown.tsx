import { useState } from 'react'
import { BarChart3 } from 'lucide-react'
import { useSelector } from 'react-redux'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'

import { useExpenses } from '../hooks/useExpenses'
import CategoryExpensesModal from './CategoryExpensesModal'

import type { RootState } from '../../../store'
import type { CategoryDisplayItem } from '../api/expenses.adapter'

interface CategoryBreakdownProps {
    debtCategory?: CategoryDisplayItem
    goalsCategory?: CategoryDisplayItem
}

const CategoryBreakdown = ({ debtCategory, goalsCategory }: CategoryBreakdownProps) => {
    const { expensesByCategory } = useExpenses()
    const [selected, setSelected] = useState<CategoryDisplayItem | null>(null)
    const salary = useSelector((state: RootState) => state.salary.salary)
    const salaryAmount = salary ? parseFloat(salary.amount) : 0
    const { formatCurrency } = useUserPreferences()

    const baseCategories = [
        ...expensesByCategory,
        ...(debtCategory ? [debtCategory] : []),
        ...(goalsCategory ? [goalsCategory] : []),
    ]

    const allCategories: CategoryDisplayItem[] = baseCategories.map(c => ({
        ...c,
        percentage: salaryAmount > 0 ? (c.total / salaryAmount) * 100 : 0,
    }))

    if (allCategories.length === 0) {
        return (
            <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-6">
                <div className="mb-5">
                    <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">Distribución por Categoría</h3>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-0.5">Vista general del presupuesto mensual estimado</p>
                </div>
                <div className="text-center py-10">
                    <BarChart3 size={40} className="mx-auto text-secondary-300 mb-3" />
                    <p className="text-sm text-secondary-500">No hay datos de categorías disponibles</p>
                </div>
            </div>
        )
    }

    return (
        <>
            <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-6">
                <div className="mb-5">
                    <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">Distribución por Categoría</h3>
                    <p className="text-sm text-secondary-500 mt-0.5">Porcentaje del salario mensual por categoría</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {allCategories.map((category, index) => {
                        const Icon = category.icon

                        return (
                            <button
                                key={`${category.id}-${index}`}
                                onClick={() => setSelected(category)}
                                className="flex flex-col gap-2 p-4 rounded-xl border border-secondary-100 dark:border-secondary-700 hover:border-secondary-300 dark:hover:border-secondary-500 hover:shadow-sm transition-all duration-200 text-left cursor-pointer"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2.5">
                                        <div className={`p-2 rounded-lg ${category.bgColor}`}>
                                            <Icon size={16} className={category.color} />
                                        </div>
                                        <span className="text-sm font-medium text-secondary-900 dark:text-white">{category.name}</span>
                                    </div>
                                    <span className="text-xs text-secondary-400 dark:text-secondary-500">{category.expenses.length} gasto{category.expenses.length !== 1 ? 's' : ''}</span>
                                </div>

                                <div className="flex items-center justify-between text-sm">
                                    <span className="font-semibold text-secondary-800 dark:text-secondary-200">
                                        {formatCurrency(category.total)}
                                    </span>
                                    <span className={`text-xs font-medium ${category.color}`}>
                                        {category.percentage.toFixed(1)}%
                                    </span>
                                </div>

                                <div className="w-full h-1.5 bg-secondary-100 dark:bg-secondary-700 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all duration-500 ${category.barColor}`}
                                        style={{ width: `${category.percentage}%` }}
                                    />
                                </div>
                            </button>
                        )
                    })}
                </div>
            </div>

            {selected && (
                <CategoryExpensesModal
                    category={selected}
                    onClose={() => setSelected(null)}
                />
            )}
        </>
    )
}

export default CategoryBreakdown
