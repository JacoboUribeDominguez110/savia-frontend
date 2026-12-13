import { Target } from 'lucide-react'

import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'
import type { GoalGridItem } from '../../types/spending-analysis.types'

interface GoalGridProps {
    goals: GoalGridItem[]
    onGoalClick?: (goal: GoalGridItem) => void
}

const TERM_LABEL: Record<string, string> = {
    short:  'Corto plazo',
    medium: 'Mediano plazo',
    long:   'Largo plazo',
}

const GoalGrid = ({ goals, onGoalClick }: GoalGridProps) => {
    const { formatCurrency } = useUserPreferences()

    if (goals.length === 0) return null

    return (
        <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Target size={15} className="text-emerald-500" />
                    <h3 className="text-sm font-semibold text-secondary-900 dark:text-white uppercase tracking-wide">Objetivos</h3>
                </div>
                <span className="text-xs text-secondary-400 dark:text-secondary-500">Aportes en el período</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {goals.map(goal => {
                    const hasSaved = goal.saved_this_period > 0
                    const overallPct = goal.amount && goal.amount > 0
                        ? Math.min((goal.current_amount / goal.amount) * 100, 100)
                        : 0

                    return (
                        <div
                            key={goal.goal_id}
                            onClick={() => onGoalClick?.(goal)}
                            className={`rounded-xl p-3.5 border border-secondary-100 dark:border-secondary-700 ${
                                onGoalClick ? 'cursor-pointer hover:border-emerald-300 dark:hover:border-emerald-700 hover:shadow-sm transition-all' : ''
                            }`}
                        >
                            <div className="flex items-start justify-between mb-2.5">
                                <div className="min-w-0 flex-1 mr-2">
                                    <p className="text-sm font-medium text-secondary-900 dark:text-white truncate">{goal.name}</p>
                                    <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">
                                        {TERM_LABEL[goal.term] ?? goal.term}
                                    </p>
                                </div>
                                <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full border flex-shrink-0 ${
                                    hasSaved
                                        ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                                        : 'bg-secondary-50 dark:bg-secondary-700 text-secondary-500 dark:text-secondary-400 border-secondary-200 dark:border-secondary-600'
                                }`}>
                                    {hasSaved ? `+${formatCurrency(goal.saved_this_period)}` : 'Sin aportes'}
                                </span>
                            </div>

                            <div className="h-1.5 bg-secondary-100 dark:bg-secondary-700 rounded-full overflow-hidden mb-2">
                                <div
                                    className="h-full rounded-full bg-emerald-400 dark:bg-emerald-500 transition-all duration-500"
                                    style={{ width: `${overallPct}%` }}
                                />
                            </div>

                            <div className="flex justify-between text-xs text-secondary-400 dark:text-secondary-500">
                                <span>{formatCurrency(goal.current_amount)} ahorrado</span>
                                {goal.amount && <span>meta: {formatCurrency(goal.amount)}</span>}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default GoalGrid
