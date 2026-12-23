import { useState, useEffect, useCallback } from 'react'
import { ChevronLeft, ChevronRight, History, Loader2 } from 'lucide-react'
import { useUserPreferences } from '../../features/profile/context/UserPreferencesContext'
import { fetchGoalHistory, type GoalHistoryItem } from '../../features/goals/api/goal-history.api'
import { upsertGoalOverride } from '../../features/goals/api/goal-overrides.api'

const prevMonth = (my: string): string => {
  const [y, m] = my.split('-').map(Number)
  return new Date(y, m - 2, 1).toISOString().slice(0, 7)
}

const nextMonth = (my: string): string => {
  const [y, m] = my.split('-').map(Number)
  return new Date(y, m, 1).toISOString().slice(0, 7)
}

const monthLabel = (my: string): string => {
  const [y, m] = my.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })
}

const currentMonthYear = () => new Date().toISOString().slice(0, 7)

const TERM_LABEL: Record<string, string> = { short: 'Corto', medium: 'Mediano', long: 'Largo' }
const TERM_COLOR: Record<string, string> = {
  short: 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400',
  medium: 'bg-accent-100 text-accent-700 dark:bg-accent-900/30 dark:text-accent-400',
  long: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
}

interface GoalHistoryViewProps {
  monthYear?: string
  onMonthYearChange?: (my: string) => void
  hideNavigation?: boolean
}

const GoalHistoryView = ({ monthYear: externalMonth, onMonthYearChange, hideNavigation }: GoalHistoryViewProps = {}) => {
  const { formatCurrency } = useUserPreferences()
  const [internalMonth, setInternalMonth] = useState(() => prevMonth(currentMonthYear()))
  const monthYear = externalMonth ?? internalMonth
  const setMonthYear = onMonthYearChange ?? setInternalMonth
  const [items, setItems] = useState<GoalHistoryItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [localAmounts, setLocalAmounts] = useState<Record<string, string>>({})

  useEffect(() => {
    setIsLoading(true)
    setLocalAmounts({})
    fetchGoalHistory(monthYear)
      .then(res => { if (res.success) setItems(res.data) })
      .catch(() => setItems([]))
      .finally(() => setIsLoading(false))
  }, [monthYear])

  const handleBlur = useCallback(async (goalId: string, currentMonthlySavings: number) => {
    const raw = localAmounts[goalId]
    if (raw === undefined) return
    const amount = parseFloat(raw) || 0
    if (amount === currentMonthlySavings) {
      setLocalAmounts(prev => { const n = { ...prev }; delete n[goalId]; return n })
      return
    }
    await upsertGoalOverride(goalId, monthYear, amount).catch(() => { /* noop */ })
    setItems(prev => prev.map(i => i.goal_id === goalId ? { ...i, monthly_savings: amount } : i))
    setLocalAmounts(prev => { const n = { ...prev }; delete n[goalId]; return n })
  }, [localAmounts, monthYear])

  const canGoForward = nextMonth(monthYear) <= currentMonthYear()

  return (
    <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-secondary-100 dark:border-secondary-700 bg-secondary-50 dark:bg-secondary-700/50">
        <div className="flex items-center gap-2">
          <History size={15} className="text-secondary-400" />
          <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Aportes del mes</span>
        </div>
        {!hideNavigation && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => setMonthYear(prevMonth(monthYear))}
              className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
            >
              <ChevronLeft size={15} className="text-secondary-500" />
            </button>
            <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300 w-36 text-center capitalize">
              {monthLabel(monthYear)}
            </span>
            <button
              onClick={() => setMonthYear(nextMonth(monthYear))}
              disabled={!canGoForward}
              className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronRight size={15} className="text-secondary-500" />
            </button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 size={20} className="animate-spin text-secondary-400" />
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-8 text-sm text-secondary-400 dark:text-secondary-500">
          Sin aportes registrados para este mes
        </div>
      ) : (
        <>
          <div className="divide-y divide-secondary-50 dark:divide-secondary-700/50">
            {items.map(item => (
              <div key={item.goal_id} className="px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-secondary-900 dark:text-white">{item.title}</p>
                  <span className={`inline-block text-[10px] font-medium px-1.5 py-0.5 rounded-full mt-0.5 ${TERM_COLOR[item.term] ?? ''}`}>
                    {TERM_LABEL[item.term] ?? item.term}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-violet-600 dark:text-violet-400">
                    +{formatCurrency(item.contributed_this_month)}
                  </p>
                  {item.monthly_savings !== null && (
                    <div className="flex items-center gap-1 justify-end mt-0.5">
                      <span className="text-xs text-secondary-400">Planeado:</span>
                      <input
                        type="number"
                        min="0"
                        step="1000"
                        value={localAmounts[item.goal_id] ?? String(item.monthly_savings)}
                        onChange={e => setLocalAmounts(prev => ({ ...prev, [item.goal_id]: e.target.value }))}
                        onBlur={() => handleBlur(item.goal_id, item.monthly_savings!)}
                        className="w-24 px-1 py-0.5 text-xs text-right border border-secondary-200 dark:border-secondary-600 rounded bg-transparent text-secondary-400 dark:text-secondary-500 focus:outline-none focus:ring-1 focus:ring-primary-400 focus:bg-white dark:focus:bg-secondary-700"
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="px-4 py-2.5 border-t border-secondary-100 dark:border-secondary-700 flex justify-between">
            <span className="text-xs text-secondary-500">Total aportado</span>
            <span className="text-sm font-semibold text-violet-600 dark:text-violet-400">
              {formatCurrency(items.reduce((s, i) => s + i.contributed_this_month, 0))}
            </span>
          </div>
        </>
      )}
    </div>
  )
}

export default GoalHistoryView
