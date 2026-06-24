import { useSpendingAnalysis } from '../../hooks/useSpendingAnalysis'
import GlobalHealth from './GlobalHealth'
import CategoryBreakdown from './CategoryBreakdown'
import BudgetGrid from './BudgetGrid'

const SpendingAnalysis = () => {
    const { globalHealth, categoryBreakdown, budgetGrid, isLoading, error } = useSpendingAnalysis()

    if (isLoading) return (
        <div className="space-y-4">
            <div className="h-36 bg-secondary-100 rounded-2xl animate-pulse" />
            <div className="h-48 bg-secondary-100 rounded-xl animate-pulse" />
            <div className="h-64 bg-secondary-100 rounded-xl animate-pulse" />
        </div>
    )

    if (error || !globalHealth) return (
        <div className="text-center py-12 text-secondary-500 text-sm">
            No se pudo cargar el análisis de gastos
        </div>
    )

    return (
        <div className="space-y-4">
            <div>
                <h2 className="text-lg font-semibold text-secondary-900">Análisis de Gastos</h2>
                <p className="text-sm text-secondary-500">Resumen de en qué estás gastando tu dinero este período (últimos 15 días)</p>
            </div>

            <GlobalHealth data={globalHealth} />
            <CategoryBreakdown categories={categoryBreakdown} totalSpent={globalHealth.spending_total} />
            <BudgetGrid budgets={budgetGrid} />
        </div>
    )
}

export default SpendingAnalysis
