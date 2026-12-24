import { useState, useEffect, useCallback } from 'react'
import { ChevronLeft, ChevronRight, History, Loader2 } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import { fetchDebtHistory, type DebtHistoryItem } from '../api/debt-history.api'
import { fetchDebtOverrides, upsertDebtOverride } from '../../expenses/api/debt-overrides.api'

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

interface DebtHistoryViewProps {
  monthYear?: string
  onMonthYearChange?: (my: string) => void
  hideNavigation?: boolean
}

const DebtHistoryView = ({ monthYear: externalMonth, onMonthYearChange, hideNavigation }: DebtHistoryViewProps = {}) => {
  const { formatCurrency } = useUserPreferences()
  const queryClient = useQueryClient()
  const [internalMonth, setInternalMonth] = useState(() => prevMonth(currentMonthYear()))
  const monthYear = externalMonth ?? internalMonth
  const setMonthYear = onMonthYearChange ?? setInternalMonth
  const [items, setItems] = useState<DebtHistoryItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [overrides, setOverrides] = useState<Map<string, number>>(new Map())
  const [localAmounts, setLocalAmounts] = useState<Record<string, string>>({})
  const [balanceSnapshots, setBalanceSnapshots] = useState<Map<string, number | null>>(new Map())
  const [localBalances, setLocalBalances] = useState<Record<string, string>>({})

  useEffect(() => {
    setIsLoading(true)
    setLocalAmounts({})
    setLocalBalances({})
    Promise.all([
      fetchDebtHistory(monthYear),
      fetchDebtOverrides(monthYear),
    ])
      .then(([histRes, ovRes]) => {
        if (histRes.success) setItems(histRes.data)
        if (ovRes.success) {
          const map = new Map<string, number>()
          const bsMap = new Map<string, number | null>()
          ovRes.data.forEach(o => {
            map.set(o.debt_id, o.amount)
            bsMap.set(o.debt_id, o.balance_snapshot)
          })
          setOverrides(map)
          setBalanceSnapshots(bsMap)
        }
      })
      .catch(() => setItems([]))
      .finally(() => setIsLoading(false))
  }, [monthYear])

  const getDisplayPayment = (debtId: string, snapshot: number): number => {
    if (localAmounts[debtId] !== undefined) return parseFloat(localAmounts[debtId]) || 0
    return overrides.get(debtId) ?? snapshot
  }

  const getInputValue = (debtId: string, snapshot: number): string => {
    if (localAmounts[debtId] !== undefined) return localAmounts[debtId]
    return String(overrides.get(debtId) ?? snapshot)
  }

  const getBalanceInputValue = (debtId: string): string => {
    if (localBalances[debtId] !== undefined) return localBalances[debtId]
    const snap = balanceSnapshots.get(debtId)
    return snap != null ? String(snap) : ''
  }

  const handleBlur = useCallback(async (debtId: string, _snapshot: number) => {
    const raw = localAmounts[debtId]
    if (raw === undefined) return
    const amount = parseFloat(raw) || 0
    setOverrides(prev => { const m = new Map(prev); m.set(debtId, amount); return m })
    await upsertDebtOverride(debtId, monthYear, amount).catch(() => { /* noop */ })
    setLocalAmounts(prev => { const n = { ...prev }; delete n[debtId]; return n })
    queryClient.invalidateQueries({ queryKey: ['spending-analysis'] })
  }, [localAmounts, monthYear, queryClient])

  const handleBalanceBlur = useCallback(async (debtId: string) => {
    const raw = localBalances[debtId]
    if (raw === undefined) return
    const snap = raw === '' ? null : (parseFloat(raw) || 0)
    setBalanceSnapshots(prev => { const m = new Map(prev); m.set(debtId, snap); return m })
    const currentAmount = overrides.get(debtId) ?? 0
    await upsertDebtOverride(debtId, monthYear, currentAmount, snap).catch(() => {})
    setLocalBalances(prev => { const n = { ...prev }; delete n[debtId]; return n })
  }, [localBalances, monthYear, overrides])

  const canGoForward = nextMonth(monthYear) <= currentMonthYear()

  return (
    <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-secondary-100 dark:border-secondary-700 bg-secondary-50 dark:bg-secondary-700/50">
        <div className="flex items-center gap-2">
          <History size={15} className="text-secondary-400" />
          <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Pagos del mes</span>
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
          Sin registros de pagos para este mes
        </div>
      ) : (
        <>
          <div className="divide-y divide-secondary-50 dark:divide-secondary-700/50">
            {items.map(item => {
              const displayPayment = getDisplayPayment(item.debt_id, item.monthly_payment)
              const pct = displayPayment > 0
                ? (item.paid_this_month / displayPayment) * 100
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
                        <div className="flex items-center gap-1 justify-end mt-0.5">
                          <span className="text-xs text-secondary-400">de</span>
                          <input
                            type="number"
                            min="0"
                            step="1000"
                            value={getInputValue(item.debt_id, item.monthly_payment)}
                            onChange={e => setLocalAmounts(prev => ({ ...prev, [item.debt_id]: e.target.value }))}
                            onBlur={() => handleBlur(item.debt_id, item.monthly_payment)}
                            className="w-24 px-1 py-0.5 text-xs text-right border border-secondary-200 dark:border-secondary-600 rounded bg-transparent dark:bg-transparent text-secondary-500 dark:text-secondary-400 focus:outline-none focus:ring-1 focus:ring-primary-400 focus:bg-white dark:focus:bg-secondary-700"
                          />
                          <span className="text-xs text-secondary-400">programado</span>
                        </div>
                      )}
                      {item.category === 'tarjeta' && (
                        <div className="flex items-center gap-1 justify-end mt-1">
                          <span className="text-xs text-secondary-400">Saldo est.</span>
                          <input
                            type="number"
                            min="0"
                            step="1000"
                            value={getBalanceInputValue(item.debt_id)}
                            placeholder="—"
                            onChange={e => setLocalBalances(prev => ({ ...prev, [item.debt_id]: e.target.value }))}
                            onBlur={() => handleBalanceBlur(item.debt_id)}
                            className="w-24 px-1 py-0.5 text-xs text-right border border-secondary-200 dark:border-secondary-600 rounded bg-transparent dark:bg-transparent text-secondary-500 dark:text-secondary-400 focus:outline-none focus:ring-1 focus:ring-primary-400 focus:bg-white dark:focus:bg-secondary-700"
                          />
                        </div>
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
