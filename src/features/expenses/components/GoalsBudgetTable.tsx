import { Target, ExternalLink } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { useGoals } from '../../goals/hooks/useGoals'

const fmt = (n: number) => `$${n.toLocaleString('es-CO')}`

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

export default GoalsBudgetTable
