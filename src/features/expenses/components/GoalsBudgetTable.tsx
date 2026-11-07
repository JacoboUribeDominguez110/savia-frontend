import { Target, ExternalLink } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { useGoals } from '../../goals/hooks/useGoals'

const fmt = (n: number) => `$${n.toLocaleString('es-CO')}`

const TERM_LABELS = {
  short: { label: 'Corto plazo', badge: 'bg-primary-100 text-primary-700' },
  medium: { label: 'Mediano plazo', badge: 'bg-accent-100 text-accent-700' },
  long: { label: 'Largo plazo', badge: 'bg-blue-100 text-blue-700' },
}

const GoalsBudgetTable = () => {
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
    <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="bg-violet-50 p-2 rounded-lg">
            <Target size={20} className="text-violet-500" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-secondary-900">Objetivos personales</h3>
            <p className="text-sm text-secondary-600">Aportes mensuales estimados a objetivos activos</p>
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
            <tr className="border-b border-secondary-200">
              <th className="text-left py-3 px-4 font-medium text-secondary-700">Objetivo</th>
              <th className="text-left py-3 px-4 font-medium text-secondary-700">Plazo</th>
              <th className="text-right py-3 px-4 font-medium text-secondary-700">Aporte mensual</th>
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
                <tr key={goal.id} className="border-b border-secondary-100 hover:bg-secondary-50 transition-colors">
                  <td className="py-3 px-4">
                    <span className="text-sm font-medium text-secondary-900">{goal.title}</span>
                    {goal.description && (
                      <p className="text-xs text-secondary-400 mt-0.5 truncate max-w-xs">{goal.description}</p>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${TERM_LABELS[goal.term].badge}`}>
                      {TERM_LABELS[goal.term].label}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right text-sm font-semibold text-secondary-900">
                    {fmt(goal.monthlySavings!)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {activeGoals.length > 0 && (
            <tfoot>
              <tr className="border-t-2 border-secondary-200">
                <td colSpan={2} className="py-3 px-4 text-sm font-semibold text-secondary-700">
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
