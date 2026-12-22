import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, History, Loader2 } from 'lucide-react'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import { fetchDebtHistory, type DebtHistoryItem } from '../api/debt-history.api'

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

const DebtHistoryView = () => {
  const { formatCurrency } = useUserPreferences()
  const [monthYear, setMonthYear] = useState(() => prevMonth(currentMonthYear()))
  const [items, setItems] = useState<DebtHistoryItem[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    setIsLoading(true)
    fetchDebtHistory(monthYear)
      .then(res => { if (res.success) setItems(res.data) })
      .catch(() => setItems([]))
      .finally(() => setIsLoading(false))
  }, [monthYear])

  const canGoForward = nextMonth(monthYear) <= currentMonthYear()

  return (
    <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-secondary-100 dark:border-secondary-700 bg-secondary-50 dark:bg-secondary-700/50">
        <div className="flex items-center gap-2">
          <History size={15} className="text-secondary-400" />
          <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Histórico de pagos</span>
        </div>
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
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 size={20} className="animate-spin text-secondary-400" />
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-8 text-sm text-secondary-400 dark:text-secondary-500">
          Sin registros de pagos para este mes
        </div>
      ) : (
        <>
          <div className="divide-y divide-secondary-50 dark:divide-secondary-700/50">
            {items.map(item => {
              const pct = item.monthly_payment > 0
                ? (item.paid_this_month / item.monthly_payment) * 100
                : null
              const isOver = pct !== null && pct > 110
              const isOk = pct !== null && pct >= 90 && pct <= 110
              return (
                <div key={item.debt_id} className="px-4 py-3">
                  <div className="flex items-center justify-between mb-1">
                    <div>
                      <p className="text-sm font-medium text-secondary-900 dark:text-white">{item.name}</p>
                      <p className="text-xs text-secondary-400 dark:text-secondary-500">{item.creditor_name}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-semibold ${isOver ? 'text-amber-500' : isOk ? 'text-primary-600 dark:text-primary-400' : 'text-secondary-700 dark:text-secondary-300'}`}>
                        {formatCurrency(item.paid_this_month)}
                      </p>
                      {item.monthly_payment > 0 && (
                        <p className="text-xs text-secondary-400">
                          de {formatCurrency(item.monthly_payment)} programado
                        </p>
                      )}
                    </div>
                  </div>
                  {pct !== null && (
                    <div className="w-full bg-secondary-100 dark:bg-secondary-700 rounded-full h-1.5 mt-1">
                      <div
                        className={`h-full rounded-full transition-all ${isOver ? 'bg-amber-400' : isOk ? 'bg-primary-500' : 'bg-secondary-300'}`}
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          <div className="px-4 py-2.5 border-t border-secondary-100 dark:border-secondary-700 flex justify-between">
            <span className="text-xs text-secondary-500">Total pagado</span>
            <span className="text-sm font-semibold text-secondary-700 dark:text-secondary-300">
              {formatCurrency(items.reduce((s, i) => s + i.paid_this_month, 0))}
            </span>
          </div>
        </>
      )}
    </div>
  )
}

export default DebtHistoryView
