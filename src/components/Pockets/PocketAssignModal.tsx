import { useState } from 'react'
import { X, Check, Plus, ArrowRightLeft, Calendar, TrendingUp, CreditCard, Target, Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { usePocketExpenses } from '../../hooks/pockets/usePocketExpenses'
import type { Pocket } from '../../data/pockets'
import type { PocketExpenseItem } from '../../services/pockets.services'

const fmt = (n: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n)

type Tab = 'scheduled' | 'variable' | 'debt' | 'goal'

const TAB_CONFIG: { key: Tab; labelKey: string; icon: React.ElementType }[] = [
  { key: 'scheduled', labelKey: 'pockets.assignModal.tabScheduled', icon: Calendar },
  { key: 'variable', labelKey: 'pockets.assignModal.tabVariable', icon: TrendingUp },
  { key: 'debt', labelKey: 'pockets.assignModal.tabDebts', icon: CreditCard },
  { key: 'goal', labelKey: 'pockets.assignModal.tabGoals', icon: Target },
]

interface Props {
  pocket: Pocket
  userId: string
  onClose: () => void
  onAssigned: () => void
}

const PocketAssignModal = ({ pocket, userId, onClose, onAssigned }: Props) => {
  const [activeTab, setActiveTab] = useState<Tab>('scheduled')
  const { allExpenses, isLoading, assign, isAssigning } = usePocketExpenses(userId, onAssigned)
  const { t } = useTranslation()

  const tabItems: Record<Tab, PocketExpenseItem[]> = {
    scheduled: allExpenses?.scheduled ?? [],
    variable: allExpenses?.variable ?? [],
    debt: allExpenses?.debts ?? [],
    goal: allExpenses?.goals ?? [],
  }

  const items = tabItems[activeTab]

  const handleToggle = (item: PocketExpenseItem) => {
    if (isAssigning) return
    const newPocketId = item.pocket_id === pocket.id ? null : pocket.id
    assign({ type: item.type, id: item.id, pocket_id: newPocketId })
  }

  const countInPocket = (tab: Tab) =>
    tabItems[tab].filter(i => i.pocket_id === pocket.id).length

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40" />

      <div
        className="relative bg-white dark:bg-secondary-800 rounded-2xl shadow-xl w-full max-w-lg flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-secondary-200 dark:border-secondary-700">
          <div>
            <h2 className="text-base font-semibold text-secondary-900 dark:text-white">{t('pockets.assignModal.title')}</h2>
            <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">{t('pockets.assignModal.pocketLabel')} <span className="font-medium">{pocket.name}</span></p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-secondary-400 hover:text-secondary-700 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex gap-1 px-6 pt-4 pb-0">
          {TAB_CONFIG.map(({ key, labelKey, icon: Icon }) => {
            const count = countInPocket(key)
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-t-lg text-xs font-medium transition-colors border-b-2 ${
                  activeTab === key
                    ? 'text-primary-600 border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                    : 'text-secondary-500 border-transparent hover:text-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700'
                }`}
              >
                <Icon size={13} />
                {t(labelKey)}
                {count > 0 && (
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                    activeTab === key ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700' : 'bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300'
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-3 min-h-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={24} className="animate-spin text-secondary-400" />
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-10 text-sm text-secondary-400">
              No hay gastos de este tipo
            </div>
          ) : (
            <div className="space-y-1.5">
              {items.map((item) => {
                const isHere = item.pocket_id === pocket.id
                const isElsewhere = item.pocket_id !== null && item.pocket_id !== pocket.id

                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border transition-colors ${
                      isHere
                        ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                        : isElsewhere
                          ? 'bg-secondary-50 dark:bg-secondary-700 border-secondary-150 dark:border-secondary-600'
                          : 'bg-white dark:bg-secondary-700/50 border-secondary-100 dark:border-secondary-600 hover:border-secondary-200 dark:hover:border-secondary-500'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span className="text-sm text-secondary-800 dark:text-white truncate font-medium">{item.name}</span>
                      {isElsewhere && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-secondary-200 dark:bg-secondary-600 text-secondary-600 dark:text-secondary-300 shrink-0 whitespace-nowrap">
                          En {item.pocket_name}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-semibold text-secondary-700 dark:text-secondary-200">{fmt(item.amount)}</span>
                      <button
                        onClick={() => handleToggle(item)}
                        disabled={isAssigning}
                        className={`p-1.5 rounded-lg transition-colors ${
                          isHere
                            ? 'bg-green-500 text-white hover:bg-green-600'
                            : isElsewhere
                              ? 'bg-secondary-200 text-secondary-600 hover:bg-secondary-300'
                              : 'bg-secondary-100 dark:bg-secondary-600 text-secondary-500 dark:text-secondary-400 hover:bg-primary-100 hover:text-primary-600'
                        }`}
                        title={isHere ? 'Quitar del bolsillo' : isElsewhere ? 'Mover a este bolsillo' : 'Agregar al bolsillo'}
                      >
                        {isHere ? <Check size={14} /> : isElsewhere ? <ArrowRightLeft size={14} /> : <Plus size={14} />}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-secondary-200 dark:border-secondary-700">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 text-sm font-medium text-secondary-700 dark:text-secondary-200 bg-secondary-100 dark:bg-secondary-700 rounded-xl hover:bg-secondary-200 dark:hover:bg-secondary-600 transition-colors"
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    </div>
  )
}

export default PocketAssignModal
