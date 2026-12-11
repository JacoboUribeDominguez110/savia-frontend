import { Flame, TrendingDown } from 'lucide-react'
import { useStreak } from '../hooks/useStreak'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'

const SavingsStreakWidget = () => {
    const { streak, lastVariableDate, isLoading } = useStreak()
    const { formatDate } = useUserPreferences()

    if (isLoading) {
        return (
            <div className="h-full bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 shadow-sm p-5 animate-pulse">
                <div className="h-4 w-40 bg-secondary-100 dark:bg-secondary-700 rounded mb-4" />
                <div className="h-8 w-24 bg-secondary-100 dark:bg-secondary-700 rounded" />
            </div>
        )
    }

    const isActive = streak > 0
    const streakLabel = streak === 1 ? 'día' : 'días'

    const lastDateFormatted = lastVariableDate
        ? formatDate(new Date(lastVariableDate + 'T12:00:00'), { day: 'numeric', month: 'long' })
        : null

    return (
        <div className={`h-full flex flex-col justify-between bg-white dark:bg-secondary-800 rounded-2xl border shadow-sm p-5 ${
            isActive
                ? 'border-orange-200 dark:border-orange-800/50'
                : 'border-secondary-100 dark:border-secondary-700'
        }`}>
            <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl ${isActive ? 'bg-orange-50 dark:bg-orange-900/20' : 'bg-secondary-100 dark:bg-secondary-700'}`}>
                        {isActive
                            ? <Flame size={18} className="text-orange-500" />
                            : <TrendingDown size={18} className="text-secondary-400" />
                        }
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-secondary-900 dark:text-white">Racha de ahorro</h3>
                        <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">
                            {isActive
                                ? `Sin gastos variables`
                                : 'Registraste gastos hoy'
                            }
                        </p>
                    </div>
                </div>

                <div className="text-right shrink-0">
                    <p className={`text-2xl font-bold ${isActive ? 'text-orange-500' : 'text-secondary-400'}`}>
                        {streak}
                        <span className="text-sm font-medium ml-1">{streakLabel}</span>
                    </p>
                </div>
            </div>

            {lastDateFormatted && (
                <p className="mt-3 text-xs text-secondary-500 dark:text-secondary-400 bg-secondary-50 dark:bg-secondary-700 rounded-lg px-3 py-2">
                    Último gasto variable: <span className="font-semibold text-secondary-700 dark:text-secondary-200">{lastDateFormatted}</span>
                </p>
            )}

            {!lastVariableDate && (
                <p className="mt-3 text-xs text-secondary-500 dark:text-secondary-400 bg-secondary-50 dark:bg-secondary-700 rounded-lg px-3 py-2">
                    Sin gastos variables registrados aún.
                </p>
            )}
        </div>
    )
}

export default SavingsStreakWidget
