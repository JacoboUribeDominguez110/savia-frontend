import { resolveColor } from '../../utils/spending-analysis.utils'
import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'
import type { CategoryBreakdownItem } from '../../types/spending-analysis.types'

const VIRTUAL_CATEGORIES = new Set(['Costo financiero', 'Deudas / Compromisos', 'Objetivos personales', 'Sin categoría'])

interface CategoryBreakdownProps {
    categories: CategoryBreakdownItem[]
    totalSpent: number
    onCategoryClick?: (name: string) => void
}

const CategoryBreakdown = ({ categories, totalSpent, onCategoryClick }: CategoryBreakdownProps) => {
    const { formatCurrency } = useUserPreferences()
    const sorted = [...categories].sort((a, b) => b.total - a.total)
    const total = sorted.reduce((sum, c) => sum + c.total, 0) || totalSpent || 1

    return (
        <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-secondary-900 dark:text-white uppercase tracking-wide">Por categoría</h3>
                <span className="text-xs text-secondary-400 dark:text-secondary-500">{formatCurrency(totalSpent)} total gastado</span>
            </div>

            <div className="relative h-3 rounded-full overflow-hidden mb-5 bg-secondary-100 dark:bg-secondary-700">
                <div className="absolute inset-0 flex gap-0.5">
                    {sorted.map((cat, i) => (
                        <div
                            key={i}
                            className="h-full transition-all duration-500"
                            style={{ width: `${(cat.total / total) * 100}%`, backgroundColor: resolveColor(cat.color, i) }}
                            title={`${cat.name}: ${((cat.total / total) * 100).toFixed(1)}%`}
                        />
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {sorted.map((cat, i) => {
                    const drillable = !!onCategoryClick
                    return (
                        <div
                            key={i}
                            onClick={drillable ? () => onCategoryClick(cat.name) : undefined}
                            className={`flex flex-col gap-0.5 rounded-lg p-1.5 -m-1.5 transition-colors ${drillable ? 'cursor-pointer hover:bg-secondary-50 dark:hover:bg-secondary-700/50' : ''}`}
                        >
                            <div className="flex items-center gap-1.5">
                                <div
                                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                                    style={{ backgroundColor: resolveColor(cat.color, i) }}
                                />
                                <span className="text-xs text-secondary-600 dark:text-secondary-400 truncate">{cat.name}</span>
                            </div>
                            <p className="text-sm font-semibold text-secondary-900 dark:text-white pl-4">{formatCurrency(cat.total)}</p>
                            <p className="text-xs font-medium pl-4" style={{ color: resolveColor(cat.color, i) }}>
                                {((cat.total / total) * 100).toFixed(1)}% del gasto
                            </p>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default CategoryBreakdown
