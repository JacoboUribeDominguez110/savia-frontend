import { AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react'

import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'
import type { GlobalHealthData } from '../../types/spending-analysis.types'

interface GlobalHealthProps {
    data: GlobalHealthData
}

const GlobalHealth = ({ data }: GlobalHealthProps) => {
    const { formatCurrency } = useUserPreferences()
    const { budget_total, spending_total, budget_used_percentage, over_budget_count } = data
    const remaining = budget_total - spending_total
    const isOver = remaining < 0
    const p = Math.round(budget_used_percentage)

    return (
        <div className={`rounded-2xl p-6 ${isOver
            ? 'bg-gradient-to-br from-red-500 to-red-700 dark:from-rose-900 dark:to-red-950'
            : 'bg-gradient-to-br from-primary-500 to-primary-700'} text-white`}>
            <div className="flex items-start justify-between mb-4">
                <div>
                    <p className="text-sm font-medium text-white/70 uppercase tracking-wide">Estado del presupuesto</p>
                    <p className="text-3xl font-bold mt-1">{formatCurrency(Math.abs(remaining))}</p>
                    <p className="text-sm text-white/70 mt-0.5">
                        {isOver ? 'excedido del total' : 'disponible este período'}
                    </p>
                </div>
                <div className="bg-white/15 rounded-xl p-2.5">
                    {isOver
                        ? <TrendingDown size={22} />
                        : remaining < budget_total * 0.2
                            ? <AlertTriangle size={22} />
                            : <TrendingUp size={22} />
                    }
                </div>
            </div>

            <div className="mb-1">
                <div className="flex justify-between text-xs text-white/60 mb-1.5">
                    <span>{formatCurrency(spending_total)} gastado</span>
                    <span>{formatCurrency(budget_total)} presupuestado</span>
                </div>
                <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-white rounded-full transition-all duration-700"
                        style={{ width: `${Math.min(p, 100)}%` }}
                    />
                </div>
            </div>

            <div className="flex justify-between text-xs text-white/60 mt-3 pt-3 border-t border-white/15">
                <span>{p}% del presupuesto utilizado</span>
                {over_budget_count > 0 && (
                    <span className="text-red-200 font-medium">
                        {over_budget_count} presupuesto{over_budget_count > 1 ? 's' : ''} excedido{over_budget_count > 1 ? 's' : ''}
                    </span>
                )}
            </div>
        </div>
    )
}

export default GlobalHealth
