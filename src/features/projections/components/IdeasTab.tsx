import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Lightbulb, ChevronDown, ChevronUp, Sparkles, Clock, AlertTriangle, ArrowRight, Filter } from 'lucide-react'

import { fetchGoalIdeas, updateGoal } from '../../goals/api/goals.api'
import type { GoalDto } from '../../goals/api/goals.api'
import type { ApiResponse } from '../../../types/api'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import { useGoalCategories } from '../../goals/hooks/useGoalCategories'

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
  const queryClient = useQueryClient()
  const { getLabelForKey: getCategoryLabel } = useGoalCategories()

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

  const [categoryFilter, setCategoryFilter] = useState<string>(() => {
    try { return sessionStorage.getItem('ideas-tab-cat-filter') ?? 'all' } catch { return 'all' }
  })
  const [onlyWithPrice, setOnlyWithPrice] = useState<boolean>(() => {
    try { return sessionStorage.getItem('ideas-tab-only-price') === 'true' } catch { return false }
  })

  const [scoreOverrides, setScoreOverrides] = useState<Record<string, number>>({})

  const scoreMutation = useMutation<ApiResponse<GoalDto>, Error, { id: string; score: number | null }>({
    mutationFn: ({ id, score }) =>
      updateGoal(id, { priority_score: score }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['goal-ideas'] }),
    onError: (_err: unknown, { id }: { id: string }) =>
      setScoreOverrides(prev => { const n = { ...prev }; delete n[id]; return n }),
  })

  const { data: rawIdeas, isLoading } = useQuery({
    queryKey: ['goal-ideas'],
    queryFn: () => fetchGoalIdeas().then(r => r.data),
    staleTime: 30_000,
  })

  const ideas: GoalDto[] = useMemo(() => Array.isArray(rawIdeas) ? rawIdeas : [], [rawIdeas])

  const filteredIdeas = useMemo(() => ideas.filter(i => {
    if (onlyWithPrice && (!i.amount || i.amount <= 0)) return false
    if (categoryFilter !== 'all' && i.idea_category !== categoryFilter) return false
    return true
  }), [ideas, onlyWithPrice, categoryFilter])

  const filteredWithPrice = useMemo(() => filteredIdeas.filter(i => i.amount && i.amount > 0), [filteredIdeas])
  const filteredWithoutPrice = useMemo(() => filteredIdeas.filter(i => !i.amount || i.amount <= 0), [filteredIdeas])

  const defaultInput = useMemo(() =>
    baseFree > 0 && filteredWithPrice.length > 0
      ? Math.round(baseFree / filteredWithPrice.length)
      : 0,
    [baseFree, filteredWithPrice.length],
  )

  const rankedData = useMemo(() => {
    const items = filteredWithPrice.map(idea => {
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
    })

    const finite = items.filter(i => i.monthsNeeded !== Infinity)
    const minM = finite.length ? Math.min(...finite.map(i => i.monthsNeeded)) : 1
    const maxM = finite.length ? Math.max(...finite.map(i => i.monthsNeeded)) : 1
    const range = maxM - minM || 1

    return items
      .map(item => {
        const factScore = item.monthsNeeded !== Infinity ? (maxM - item.monthsNeeded) / range : 0
        const effectiveScore = scoreOverrides[item.idea.id] ?? item.idea.priority_score ?? 0
        const rankScore = factScore * 0.6 + (effectiveScore / 5) * 0.4
        return { ...item, rankScore }
      })
      .sort((a, b) => {
        if (a.monthsNeeded === Infinity && b.monthsNeeded === Infinity) return b.rankScore - a.rankScore
        if (a.monthsNeeded === Infinity) return 1
        if (b.monthsNeeded === Infinity) return -1
        return b.rankScore - a.rankScore
      })
  }, [filteredWithPrice, inputOverrides, defaultInput, scoreOverrides])

  const handleInputChange = (id: string, value: string) => {
    setInputOverrides(prev => ({ ...prev, [id]: value }))
    try { sessionStorage.setItem(`idea-sim-${id}`, value) } catch { /* ignore */ }
  }

  const handleScoreChange = (id: string, score: number) => {
    const current = scoreOverrides[id] ?? ideas.find(i => i.id === id)?.priority_score ?? 0
    const newScore = current === score ? 0 : score
    setScoreOverrides(prev => ({ ...prev, [id]: newScore }))
    scoreMutation.mutate({ id, score: newScore || null })
  }

  const StarRatingInline = ({ score, ideaId }: { score: number; ideaId: string }) => (
    <div className="flex gap-0.5 shrink-0" onClick={e => e.stopPropagation()}>
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          type="button"
          onClick={e => { e.stopPropagation(); handleScoreChange(ideaId, n) }}
          className={`text-base leading-none transition-colors ${n <= score ? 'text-amber-400 hover:text-amber-500' : 'text-secondary-300 dark:text-secondary-600 hover:text-amber-300'}`}
        >
          {n <= score ? '★' : '☆'}
        </button>
      ))}
    </div>
  )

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
            {baseFree > 0 && filteredWithPrice.length > 0 && defaultInput > 0 && (
              <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">
                ~{formatCurrency(defaultInput)}/idea si dividís parejo
              </p>
            )}
          </div>
        </div>
      </div>

      {(ideas.some(i => i.idea_category) || ideas.some(i => i.amount)) && (
        <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm px-4 py-2.5 flex items-center gap-2 flex-wrap">
          <Filter size={12} className="text-secondary-400 shrink-0" />
          <button
            type="button"
            onClick={() => { setCategoryFilter('all'); try { sessionStorage.setItem('ideas-tab-cat-filter', 'all') } catch {} }}
            className={`px-2.5 py-0.5 text-xs rounded-full border transition-colors ${categoryFilter === 'all' ? 'bg-secondary-700 dark:bg-secondary-200 border-secondary-700 dark:border-secondary-200 text-white dark:text-secondary-900' : 'border-secondary-200 dark:border-secondary-600 text-secondary-500 hover:border-secondary-400'}`}
          >
            Todas
          </button>
          {[...new Set(ideas.map(i => i.idea_category).filter(Boolean))].map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                const v = categoryFilter === cat ? 'all' : cat!
                setCategoryFilter(v)
                try { sessionStorage.setItem('ideas-tab-cat-filter', v) } catch {}
              }}
              className={`px-2.5 py-0.5 text-xs rounded-full border transition-colors ${categoryFilter === cat ? 'bg-amber-100 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-400' : 'border-secondary-200 dark:border-secondary-600 text-secondary-500 hover:border-amber-300 hover:text-amber-600'}`}
            >
              {getCategoryLabel(cat)}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              const v = !onlyWithPrice
              setOnlyWithPrice(v)
              try { sessionStorage.setItem('ideas-tab-only-price', String(v)) } catch {}
            }}
            className={`ml-auto px-2.5 py-0.5 text-xs rounded-full border transition-colors ${onlyWithPrice ? 'bg-primary-100 dark:bg-primary-900/30 border-primary-300 text-primary-700 dark:text-primary-400' : 'border-secondary-200 dark:border-secondary-600 text-secondary-500 hover:border-primary-300 hover:text-primary-600'}`}
          >
            Solo con precio
          </button>
        </div>
      )}

      {filteredIdeas.length === 0 && ideas.length > 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-center gap-2">
          <p className="text-sm font-medium text-secondary-600 dark:text-secondary-300">Ninguna idea coincide con los filtros</p>
          <button
            type="button"
            onClick={() => { setCategoryFilter('all'); setOnlyWithPrice(false); try { sessionStorage.setItem('ideas-tab-cat-filter', 'all'); sessionStorage.setItem('ideas-tab-only-price', 'false') } catch {} }}
            className="text-xs text-primary-600 dark:text-primary-400 hover:underline"
          >
            Limpiar filtros
          </button>
        </div>
      )}

      {rankedData.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide px-1">
            Ranking por alcanzabilidad
          </p>
          {rankedData.map(({ idea, deadline, projectedPrice, monthsNeeded, isUrgent }, idx) => {
            const isSuggested = idx === 0 && monthsNeeded !== Infinity
            const isExpanded = expandedId === idea.id
            const hasInflation = !!(idea.idea_interest_rate && idea.idea_interest_rate > 0 && deadline && idea.amount && projectedPrice > idea.amount)
            const effectiveScore = scoreOverrides[idea.id] ?? idea.priority_score ?? 0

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
                  <StarRatingInline score={effectiveScore} ideaId={idea.id} />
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

      {!onlyWithPrice && filteredWithoutPrice.length > 0 && (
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
            {filteredWithoutPrice.map(idea => (
              <p key={idea.id} className="text-sm text-secondary-600 dark:text-secondary-400">{idea.title}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default IdeasTab
