import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Lightbulb, ChevronDown, ChevronUp, Sparkles, Clock, AlertTriangle, ArrowRight } from 'lucide-react'

import { fetchGoalIdeas } from '../../goals/api/goals.api'
import type { GoalDto } from '../../goals/api/goals.api'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'

const calcProjectedPrice = (amount: number, ratePercent: number, deadlineYYYYMM: string): number => {
  const now = new Date()
  const [y, m] = deadlineYYYYMM.split('-').map(Number)
  const deadline = new Date(y, m - 1, 1)
  const months = Math.max(0, (deadline.getFullYear() - now.getFullYear()) * 12 + (deadline.getMonth() - now.getMonth()))
  return amount * Math.pow(1 + ratePercent / 100 / 12, months)
}

const monthsToDeadlineCalc = (deadlineYYYYMM: string): number => {
  const now = new Date()
  const [y, m] = deadlineYYYYMM.split('-').map(Number)
  const dl = new Date(y, m - 1, 1)
  return Math.max(0, (dl.getFullYear() - now.getFullYear()) * 12 + (dl.getMonth() - now.getMonth()))
}

const estimatedDateLabel = (months: number): string => {
  const d = new Date()
  d.setMonth(d.getMonth() + months)
  return d.toLocaleDateString('es-CO', { month: 'short', year: 'numeric' })
}

const currentMonthLabel = (): string =>
  new Date().toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })

const formatDeadlineLabel = (deadlineYYYYMM: string): string => {
  const [y, m] = deadlineYYYYMM.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('es-CO', { month: 'short', year: 'numeric' })
}

const normalizeDeadline = (d: string | null | undefined): string | null => {
  if (!d) return null
  return d.length > 7 ? d.slice(0, 7) : d
}

interface IdeasTabProps {
  baseFree: number
  loading?: boolean
}

const IdeasTab = ({ baseFree, loading }: IdeasTabProps) => {
  const { formatCurrency } = useUserPreferences()
  const navigate = useNavigate()
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [inputOverrides, setInputOverrides] = useState<Record<string, string>>(() => {
    const result: Record<string, string> = {}
    try {
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i)
        if (key?.startsWith('idea-sim-')) {
          result[key.replace('idea-sim-', '')] = sessionStorage.getItem(key) ?? ''
        }
      }
    } catch { /* ignore */ }
    return result
  })

  const { data: rawIdeas, isLoading } = useQuery({
    queryKey: ['goal-ideas'],
    queryFn: () => fetchGoalIdeas().then(r => r.data),
    staleTime: 30_000,
  })

  const ideas: GoalDto[] = useMemo(() => Array.isArray(rawIdeas) ? rawIdeas : [], [rawIdeas])
  const ideasWithPrice = useMemo(() => ideas.filter(i => i.amount && i.amount > 0), [ideas])
  const ideasWithoutPrice = useMemo(() => ideas.filter(i => !i.amount || i.amount <= 0), [ideas])

  const defaultInput = useMemo(() =>
    baseFree > 0 && ideasWithPrice.length > 0
      ? Math.round(baseFree / ideasWithPrice.length)
      : 0,
    [baseFree, ideasWithPrice.length],
  )

  const rankedData = useMemo(() => {
    return ideasWithPrice.map(idea => {
      const override = inputOverrides[idea.id]
      const overrideNum = override !== undefined && override !== '' ? parseFloat(override) : NaN
      const monthly = !isNaN(overrideNum) && overrideNum > 0 ? overrideNum : defaultInput

      const deadline = normalizeDeadline(idea.idea_deadline)

      const projectedPrice = (() => {
        if (!idea.amount) return 0
        if (idea.idea_interest_rate && idea.idea_interest_rate > 0 && deadline) {
          return calcProjectedPrice(idea.amount, idea.idea_interest_rate, deadline)
        }
        return idea.amount
      })()

      const monthsNeeded = monthly > 0 ? Math.ceil(projectedPrice / monthly) : Infinity
      const dtl = deadline ? monthsToDeadlineCalc(deadline) : null
      const isUrgent = monthsNeeded !== Infinity && dtl !== null && monthsNeeded > dtl

      return { idea, monthly, deadline, projectedPrice, monthsNeeded, isUrgent }
    }).sort((a, b) => {
      if (a.monthsNeeded === Infinity && b.monthsNeeded === Infinity) return 0
      if (a.monthsNeeded === Infinity) return 1
      if (b.monthsNeeded === Infinity) return -1
      return a.monthsNeeded - b.monthsNeeded
    })
  }, [ideasWithPrice, inputOverrides, defaultInput])

  const handleInputChange = (id: string, value: string) => {
    setInputOverrides(prev => ({ ...prev, [id]: value }))
    try { sessionStorage.setItem(`idea-sim-${id}`, value) } catch { /* ignore */ }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent" />
      </div>
    )
  }

  if (ideas.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
        <Lightbulb size={36} className="text-secondary-300 dark:text-secondary-600" />
        <div>
          <p className="text-sm font-medium text-secondary-700 dark:text-secondary-200">No tenés ideas guardadas</p>
          <p className="text-xs text-secondary-400 mt-1">Agregá ideas en Objetivos para simular cuándo podés lograrlas</p>
        </div>
        <button
          onClick={() => navigate('/goals')}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
        >
          Agregar ideas en Objetivos
          <ArrowRight size={14} />
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <p className="text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-0.5">
              Capacidad de ahorro disponible
            </p>
            {loading ? (
              <div className="animate-pulse h-7 w-36 bg-secondary-200 dark:bg-secondary-700 rounded-lg mt-1" />
            ) : baseFree > 0 ? (
              <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                {formatCurrency(baseFree)}
                <span className="text-sm font-normal text-secondary-500 dark:text-secondary-400 ml-1">/mes</span>
              </p>
            ) : (
              <p className="text-base font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                <AlertTriangle size={15} />
                Sin sobrante este mes
              </p>
            )}
          </div>
          <div className="text-right">
            <p className="text-xs text-secondary-400 dark:text-secondary-500">Basado en {currentMonthLabel()}</p>
            {baseFree > 0 && ideasWithPrice.length > 0 && defaultInput > 0 && (
              <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">
                ~{formatCurrency(defaultInput)}/idea si dividís parejo
              </p>
            )}
          </div>
        </div>
      </div>

      {rankedData.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide px-1">
            Ranking por alcanzabilidad
          </p>
          {rankedData.map(({ idea, deadline, projectedPrice, monthsNeeded, isUrgent }, idx) => {
            const isSuggested = idx === 0 && monthsNeeded !== Infinity
            const isExpanded = expandedId === idea.id
            const hasInflation = !!(idea.idea_interest_rate && idea.idea_interest_rate > 0 && deadline && idea.amount && projectedPrice > idea.amount)

            return (
              <div
                key={idea.id}
                className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm overflow-hidden"
              >
                <button
                  onClick={() => setExpandedId(isExpanded ? null : idea.id)}
                  className="w-full flex items-center gap-3 p-4 text-left hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-colors"
                >
                  <span className="shrink-0 w-7 h-7 rounded-full bg-secondary-100 dark:bg-secondary-700 flex items-center justify-center text-xs font-bold text-secondary-600 dark:text-secondary-300">
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                      <p className="text-sm font-semibold text-secondary-900 dark:text-white">{idea.title}</p>
                      {isSuggested && (
                        <span className="flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400">
                          <Sparkles size={9} />
                          Sugerida
                        </span>
                      )}
                      {isUrgent && (
                        <span className="flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400">
                          <Clock size={9} />
                          Urgente
                        </span>
                      )}
                    </div>
                    {monthsNeeded !== Infinity ? (
                      <p className="text-xs text-secondary-500 dark:text-secondary-400">
                        {monthsNeeded} {monthsNeeded === 1 ? 'mes' : 'meses'} · {estimatedDateLabel(monthsNeeded)}
                      </p>
                    ) : (
                      <p className="text-xs text-secondary-400 dark:text-secondary-500 italic">
                        Ingresá un ahorro mensual para simular
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 text-right">
                    {idea.amount && (
                      <p className="text-sm font-bold text-secondary-800 dark:text-white">{formatCurrency(idea.amount)}</p>
                    )}
                    {deadline && (
                      <p className="text-xs text-secondary-400 dark:text-secondary-500">{formatDeadlineLabel(deadline)}</p>
                    )}
                  </div>
                  <div className="shrink-0 text-secondary-400 dark:text-secondary-500">
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-4 pb-4 border-t border-secondary-100 dark:border-secondary-700 pt-3 flex flex-col gap-3">
                    <div>
                      <label className="block text-xs font-medium text-secondary-600 dark:text-secondary-300 mb-1.5">
                        ¿Cuánto querés ahorrar por mes?
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400 text-sm">$</span>
                        <input
                          type="number"
                          min="0"
                          value={inputOverrides[idea.id] ?? (defaultInput > 0 ? String(defaultInput) : '')}
                          onChange={e => handleInputChange(idea.id, e.target.value)}
                          placeholder={defaultInput > 0 ? String(defaultInput) : '0'}
                          className="w-full pl-7 pr-3 py-2 text-sm border border-secondary-200 dark:border-secondary-700 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-300"
                        />
                      </div>
                    </div>

                    {monthsNeeded !== Infinity && (
                      <div className="flex flex-wrap gap-2">
                        <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-secondary-100 dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200">
                          Meses necesarios: {monthsNeeded}
                        </span>
                        <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-secondary-100 dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200">
                          Fecha estimada: {estimatedDateLabel(monthsNeeded)}
                        </span>
                        {hasInflation && (
                          <span className="text-xs font-medium px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400">
                            Precio proyectado con inflación: {formatCurrency(projectedPrice)}
                          </span>
                        )}
                      </div>
                    )}

                    {isUrgent && (
                      <div className="flex items-start gap-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2.5">
                        <AlertTriangle size={14} className="text-amber-500 mt-0.5 shrink-0" />
                        <p className="text-xs text-amber-700 dark:text-amber-300">
                          Con este ritmo no llegás al plazo. Considerá aumentar el ahorro mensual.
                        </p>
                      </div>
                    )}

                    <p className="text-xs text-secondary-400 dark:text-secondary-500">Basado en {currentMonthLabel()}</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {ideasWithoutPrice.length > 0 && (
        <div className="border-2 border-dashed border-secondary-200 dark:border-secondary-700 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">
              Sin precio definido
            </p>
            <button
              onClick={() => navigate('/goals')}
              className="flex items-center gap-1 text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
            >
              Agregar precio →
            </button>
          </div>
          <div className="flex flex-col gap-1.5">
            {ideasWithoutPrice.map(idea => (
              <p key={idea.id} className="text-sm text-secondary-600 dark:text-secondary-400">{idea.title}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default IdeasTab
