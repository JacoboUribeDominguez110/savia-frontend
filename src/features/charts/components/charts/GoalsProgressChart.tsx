import { Target, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useChartData } from '../../hooks/useCharts'
import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'
import type { GoalProgressItem } from '../../../../types/charts.types'

interface GoalsProgressChartProps {
    chartId: string
}

const TERM_LABELS: Record<string, string> = {
    short: 'Corto plazo',
    mid: 'Mediano plazo',
    long: 'Largo plazo',
}

function goalColor(pct: number): string {
    if (pct >= 100) return '#22c55e'
    if (pct >= 60) return '#3b82f6'
    if (pct >= 30) return '#f97316'
    return '#94a3b8'
}

const GoalsProgressChart = ({ chartId }: GoalsProgressChartProps) => {
    const { data, isLoading } = useChartData(chartId)
    const { formatCurrency } = useUserPreferences()
    const navigate = useNavigate()

    const goals = data as GoalProgressItem[]

    if (isLoading) {
        return (
            <div className="flex flex-col h-full gap-4">
                <div className="h-6 w-56 bg-secondary-100 dark:bg-secondary-700 rounded animate-pulse" />
                {[1, 2, 3].map(i => (
                    <div key={i} className="h-16 bg-secondary-100 dark:bg-secondary-700 rounded-xl animate-pulse" />
                ))}
            </div>
        )
    }

    if (goals.length === 0) {
        return (
            <div className="flex flex-col h-full items-center justify-center gap-3 text-secondary-400">
                <Target size={36} strokeWidth={1.5} />
                <p className="text-sm">No tienes metas de ahorro activas</p>
            </div>
        )
    }

    const grouped = goals.reduce<Record<string, GoalProgressItem[]>>((acc, g) => {
        const key = g.term ?? 'short'
        if (!acc[key]) acc[key] = []
        acc[key].push(g)
        return acc
    }, {})

    return (
        <div className="flex flex-col h-full overflow-y-auto">
            <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-xl font-semibold text-secondary-900 dark:text-white">Progreso de metas</h2>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1">{goals.length} meta{goals.length !== 1 ? 's' : ''} activa{goals.length !== 1 ? 's' : ''}</p>
                </div>
                <button
                    onClick={() => navigate('/goals')}
                    className="flex items-center gap-1 text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors shrink-0 mt-0.5"
                >
                    Gestionar
                    <ArrowRight size={12} />
                </button>
            </div>

            <div className="space-y-6">
                {Object.entries(grouped).map(([term, termGoals]) => (
                    <div key={term}>
                        <p className="text-xs font-semibold text-secondary-400 uppercase tracking-wide mb-3">
                            {TERM_LABELS[term] ?? term}
                        </p>
                        <div className="space-y-3">
                            {termGoals.map(goal => {
                                const color = goalColor(goal.percentage)
                                const pct = Math.min(goal.percentage, 100)
                                return (
                                    <div key={goal.id} className="bg-secondary-50 dark:bg-secondary-700 rounded-xl p-4">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-secondary-900 dark:text-white truncate">{goal.title}</p>
                                                {goal.monthly_savings !== null && (
                                                    <p className="text-xs text-secondary-400 mt-0.5">
                                                        {formatCurrency(goal.monthly_savings)}/mes
                                                    </p>
                                                )}
                                            </div>
                                            <span
                                                className="ml-3 text-sm font-bold shrink-0"
                                                style={{ color }}
                                            >
                                                {goal.percentage.toFixed(1)}%
                                            </span>
                                        </div>

                                        <div className="h-2 bg-secondary-200 dark:bg-secondary-600 rounded-full overflow-hidden mb-2">
                                            <div
                                                className="h-full rounded-full transition-all duration-700"
                                                style={{ width: `${pct}%`, backgroundColor: color }}
                                            />
                                        </div>

                                        <div className="flex justify-between text-xs text-secondary-500 dark:text-secondary-400">
                                            <span>{formatCurrency(goal.current_amount)} ahorrado</span>
                                            <span>Meta: {formatCurrency(goal.target_amount)}</span>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default GoalsProgressChart
