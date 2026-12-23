import { useState } from 'react'
import { Inbox, ChevronDown, ChevronUp, Calendar, TrendingUp, CreditCard, Target } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { usePocketExpenses } from '../../hooks/pockets/usePocketExpenses'
import type { PocketExpenseItem } from '../../services/pockets.services'

const fmt = (n: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n)

const GROUP_CONFIG = [
  { key: 'scheduled' as const, labelKey: 'pockets.assignModal.tabScheduled', Icon: Calendar, color: 'text-info', bg: 'bg-info/10' },
  { key: 'variable' as const, labelKey: 'pockets.assignModal.tabVariable', Icon: TrendingUp, color: 'text-accent-600', bg: 'bg-accent/10' },
  { key: 'debts' as const, labelKey: 'pockets.assignModal.tabDebts', Icon: CreditCard, color: 'text-red-500', bg: 'bg-red-50' },
  { key: 'goals' as const, labelKey: 'pockets.assignModal.tabGoals', Icon: Target, color: 'text-violet-500', bg: 'bg-violet-50 dark:bg-violet-900/20' },
]

interface GroupProps {
  labelKey: string
  Icon: React.ElementType
  color: string
  bg: string
  items: PocketExpenseItem[]
}

const Group = ({ labelKey, Icon, color, bg, items }: GroupProps) => {
  const { t } = useTranslation()
  if (items.length === 0) return null
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <div className={`p-1.5 rounded-lg ${bg}`}>
          <Icon size={13} className={color} />
        </div>
        <span className="text-xs font-semibold text-secondary-600 dark:text-secondary-300 uppercase tracking-wide">{t(labelKey)}</span>
        <span className="text-xs text-secondary-400">({items.length})</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mb-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-2 px-3 py-2 bg-secondary-50 dark:bg-secondary-700 rounded-lg border border-secondary-100 dark:border-secondary-600"
          >
            <span className="text-sm text-secondary-700 dark:text-secondary-200 truncate">{item.name}</span>
            <span className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 shrink-0">{fmt(item.amount)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

interface Props {
  userId: string
}

const UnassignedExpenses = ({ userId }: Props) => {
  const [expanded, setExpanded] = useState(false)
  const { allExpenses, isLoading } = usePocketExpenses(userId)
  const { t } = useTranslation()

  if (isLoading) return null

  const unassigned = {
    scheduled: (allExpenses?.scheduled ?? []).filter(e => e.pocket_id === null),
    variable: (allExpenses?.variable ?? []).filter(e => e.pocket_id === null),
    debts: (allExpenses?.debts ?? []).filter(e => e.pocket_id === null),
    goals: (allExpenses?.goals ?? []).filter(e => e.pocket_id === null),
  }

  const totalUnassigned =
    unassigned.scheduled.length + unassigned.variable.length +
    unassigned.debts.length + unassigned.goals.length

  if (totalUnassigned === 0) return null

  return (
    <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 border-l-4 border-l-amber-400 overflow-hidden">
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="bg-amber-50 p-2 rounded-lg">
            <Inbox size={18} className="text-amber-500" />
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold text-secondary-900 dark:text-white">{t('pockets.unassigned.title')}</p>
            <p className="text-xs text-secondary-500 dark:text-secondary-400">
              {totalUnassigned} ítem{totalUnassigned !== 1 ? 's' : ''} aún no asignado{totalUnassigned !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-semibold rounded-full">
            {totalUnassigned}
          </span>
          {expanded ? <ChevronUp size={16} className="text-secondary-400" /> : <ChevronDown size={16} className="text-secondary-400" />}
        </div>
      </button>

      {expanded && (
        <div className="px-6 pb-5 pt-1 border-t border-secondary-100 dark:border-secondary-700">
          <p className="text-xs text-secondary-400 mb-4 mt-3">
            Abre el modal "Gestionar" de un bolsillo para asignar estos ítems.
          </p>
          {GROUP_CONFIG.map(({ key, labelKey, Icon, color, bg }) => (
            <Group
              key={key}
              labelKey={labelKey}
              Icon={Icon}
              color={color}
              bg={bg}
              items={unassigned[key]}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default UnassignedExpenses
