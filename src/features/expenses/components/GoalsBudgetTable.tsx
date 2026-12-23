import { useState } from 'react'
import { Target, ExternalLink, Lightbulb, ChevronDown, ChevronUp, ArrowRight, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { useGoals } from '../../goals/hooks/useGoals'
import type { GoalTerm } from '../../goals/api/goals.api'

const fmt = (n: number) => `$${n.toLocaleString('es-CO')}`

const calcProjectedPrice = (amount: number, ratePercent: number, deadlineYYYYMM: string): number => {
  const now = new Date()
  const [y, m] = deadlineYYYYMM.split('-').map(Number)
  const deadline = new Date(y, m - 1, 1)
  const months = Math.max(0, (deadline.getFullYear() - now.getFullYear()) * 12 + (deadline.getMonth() - now.getMonth()))
  return amount * Math.pow(1 + ratePercent / 100 / 12, months)
}

const formatDeadlineLabel = (yyyyMM: string): string => {
  const [y, m] = yyyyMM.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('es-CO', { month: 'short', year: 'numeric' })
}

const IdeasPlannerSection = () => {
  const { ideas, handleConvertIdeaToGoal } = useGoals()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [convertingId, setConvertingId] = useState<string | null>(null)

  const relevantIdeas = ideas.filter(i => !!i.amount)

  if (relevantIdeas.length === 0) return null

  return (
    <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 overflow-hidden">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="bg-amber-50 dark:bg-amber-900/20 p-2 rounded-lg">
            <Lightbulb size={18} className="text-amber-500" />
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold text-secondary-900 dark:text-white">Ideas para este período</p>
            <p className="text-xs text-secondary-500 dark:text-secondary-400">Ideas con precio definido — conviértelas en objetivo</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded-full">{relevantIdeas.length}</span>
          {open ? <ChevronUp size={16} className="text-secondary-400" /> : <ChevronDown size={16} className="text-secondary-400" />}
        </div>
      </button>

      {open && (
        <div className="border-t border-secondary-100 dark:border-secondary-700">
          <ul className="divide-y divide-secondary-50 dark:divide-secondary-700">
            {relevantIdeas.map(idea => {
              const projected = idea.ideaInterestRate && idea.ideaDeadline
                ? calcProjectedPrice(idea.amount!, idea.ideaInterestRate, idea.ideaDeadline)
                : null
              return (
                <li key={idea.id} className="px-6 py-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">{idea.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-secondary-500 dark:text-secondary-400">{fmt(idea.amount!)}</span>
                      {projected && Math.abs(projected - idea.amount!) > 1 && (
                        <span className="text-xs text-amber-500">→ {fmt(Math.round(projected))}</span>
                      )}
                      {idea.ideaDeadline && (
                        <span className="text-xs text-secondary-400">· Para {formatDeadlineLabel(idea.ideaDeadline)}</span>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-1.5">
                    {convertingId === idea.id ? (
                      <>
                        <span className="text-xs text-secondary-500">Término:</span>
                        {(['short', 'medium', 'long'] as GoalTerm[]).map(term => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => { handleConvertIdeaToGoal(idea.id, term); setConvertingId(null); navigate('/goals') }}
                            className="text-xs px-2 py-1 rounded-lg border border-secondary-200 dark:border-secondary-600 hover:border-primary-400 hover:text-primary-600 transition-colors text-secondary-600 dark:text-secondary-300"
                          >
                            {term === 'short' ? 'Corto' : term === 'medium' ? 'Medio' : 'Largo'}
                          </button>
                        ))}
                        <button type="button" onClick={() => setConvertingId(null)} className="text-secondary-400 hover:text-secondary-600 transition-colors">
                          <X size={12} />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConvertingId(idea.id)}
                        className="flex items-center gap-1 text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
                      >
                        Convertir
                        <ArrowRight size={12} />
                      </button>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

const TERM_BADGES = {
  short: 'bg-primary-100 text-primary-700',
  medium: 'bg-accent-100 text-accent-700',
  long: 'bg-blue-100 text-blue-700',
}

const GoalsBudgetTable = () => {
  const { t } = useTranslation()
  const { columns, isLoading } = useGoals()
  const navigate = useNavigate()

  const activeGoals = [
    ...columns.short.map(g => ({ ...g, term: 'short' as const })),
    ...columns.medium.map(g => ({ ...g, term: 'medium' as const })),
    ...columns.long.map(g => ({ ...g, term: 'long' as const })),
  ].filter(g => g.isActive && (g.monthlySavings ?? 0) > 0)

  const total = activeGoals.reduce((sum, g) => sum + (g.monthlySavings ?? 0), 0)

  if (!isLoading && activeGoals.length === 0) return null

  return (
    <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="bg-violet-50 dark:bg-violet-900/30 p-2 rounded-lg">
            <Target size={20} className="text-violet-500 dark:text-violet-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">Objetivos personales</h3>
            <p className="text-sm text-secondary-600 dark:text-secondary-400">Aportes mensuales estimados a objetivos activos</p>
          </div>
        </div>
        <button
          onClick={() => navigate('/goals')}
          className="flex items-center gap-1.5 text-xs font-medium text-primary-600 hover:text-primary-700 px-3 py-1.5 rounded-lg hover:bg-primary-50 transition-colors"
        >
          <ExternalLink size={13} />
          Gestionar objetivos
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-secondary-200 dark:border-secondary-700">
              <th className="text-left py-3 px-4 font-medium text-secondary-700 dark:text-secondary-300">Objetivo</th>
              <th className="text-left py-3 px-4 font-medium text-secondary-700 dark:text-secondary-300">Plazo</th>
              <th className="text-right py-3 px-4 font-medium text-secondary-700 dark:text-secondary-300">Aporte mensual</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={3} className="text-center py-8 text-sm text-secondary-400">
                  Cargando objetivos...
                </td>
              </tr>
            ) : activeGoals.length === 0 ? (
              <tr>
                <td colSpan={3} className="text-center py-8 text-sm text-secondary-400">
                  No hay objetivos con aporte mensual registrado
                </td>
              </tr>
            ) : (
              activeGoals.map(goal => (
                <tr key={goal.id} className="border-b border-secondary-100 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-colors">
                  <td className="py-3 px-4">
                    <span className="text-sm font-medium text-secondary-900 dark:text-white">{goal.title}</span>
                    {goal.description && (
                      <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5 truncate max-w-xs">{goal.description}</p>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${TERM_BADGES[goal.term]}`}>
                      {goal.term === 'short' ? t('goals.shortTerm') : goal.term === 'medium' ? t('goals.mediumTerm') : t('goals.longTerm')}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right text-sm font-semibold text-secondary-900 dark:text-white">
                    {fmt(goal.monthlySavings!)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {activeGoals.length > 0 && (
            <tfoot>
              <tr className="border-t-2 border-secondary-200 dark:border-secondary-600">
                <td colSpan={2} className="py-3 px-4 text-sm font-semibold text-secondary-700 dark:text-secondary-300">
                  Total mensual objetivos
                </td>
                <td className="py-3 px-4 text-right text-base font-bold text-violet-600">
                  {fmt(total)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  )
}

export { IdeasPlannerSection }
export default GoalsBudgetTable
