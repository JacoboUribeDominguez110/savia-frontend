import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import type { CatHealthItem, CatStatus } from '../types'

const STATUS_CONFIG: Record<CatStatus, {
  Icon: typeof CheckCircle2; cls: string; bar: string
}> = {
  ok:       { Icon: CheckCircle2,  cls: 'text-primary-500', bar: '#22c55e' },
  warn:     { Icon: AlertTriangle, cls: 'text-amber-500',   bar: '#f59e0b' },
  critical: { Icon: AlertTriangle, cls: 'text-red-500',     bar: '#ef4444' },
}

const PCT_TEXT: Record<CatStatus, string> = {
  ok:       'text-primary-600',
  warn:     'text-amber-600',
  critical: 'text-red-600',
}

interface CategoryHealthProps {
  items: CatHealthItem[]
}

const CategoryHealth = ({ items }: CategoryHealthProps) => {
  const { formatCurrency } = useUserPreferences()
  const navigate = useNavigate()
  return (
  <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-6 flex flex-col gap-4">
    <div>
      <h2 className="text-base font-semibold text-secondary-900 dark:text-white">
        ¿Estoy gastando demasiado en alguna categoría?
      </h2>
      <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">
        Peso de cada categoría sobre el ingreso mensual
      </p>
    </div>

    {items.length > 0 ? (
      <>
        <div className="flex flex-col gap-3">
          {items.map(({ id, name, total, pct, status }) => {
            const { Icon, cls, bar } = STATUS_CONFIG[status]
            return (
              <div key={id} onClick={() => navigate('/expenses')} className="cursor-pointer hover:opacity-80 transition-opacity">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Icon size={13} className={cls} />
                    <span className="text-sm text-secondary-700 dark:text-secondary-200 truncate">{name}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-secondary-400">
                      {formatCurrency(total)}
                    </span>
                    <span className={`text-xs font-semibold min-w-[3rem] text-right ${PCT_TEXT[status]}`}>
                      {pct.toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="w-full bg-secondary-100 dark:bg-secondary-700 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-1.5 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: bar }}
                  />
                </div>
              </div>
            )
          })}
        </div>

        <div className="border-t border-secondary-100 dark:border-secondary-700 pt-3 flex items-center gap-5 text-xs text-secondary-400 dark:text-secondary-500">
          <span className="flex items-center gap-1">
            <CheckCircle2 size={11} className="text-primary-500" />
            Bajo 20%
          </span>
          <span className="flex items-center gap-1">
            <AlertTriangle size={11} className="text-amber-500" />
            20–35%
          </span>
          <span className="flex items-center gap-1">
            <AlertTriangle size={11} className="text-red-500" />
            Sobre 35%
          </span>
        </div>
      </>
    ) : (
      <div className="flex-1 flex items-center justify-center py-8">
        <p className="text-sm text-secondary-400">Sin datos de categorías disponibles</p>
      </div>
    )}
  </div>
  )
}

export default CategoryHealth
