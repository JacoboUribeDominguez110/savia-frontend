import { useState } from 'react'
import { Wallet, Trash2, Pencil, Check, X, ShoppingBag, Settings2, Target, ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

import { type Pocket, POCKET_COLOR_CONFIG } from '../../data/pockets'
import PocketAssignModal from './PocketAssignModal'

const formatCOP = (value: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value)

const COLOR_CONFIG = POCKET_COLOR_CONFIG

interface PocketCardProps {
  pocket: Pocket
  userId: string
  onDelete: (id: string) => void
  onRename: (id: string, name: string) => void
  onAddExpense: (pocketId: string, name: string, amount: number) => void
  onRemoveExpense: (pocketId: string, expenseId: number) => void
  onRefetchPockets: () => void
}

const PocketCard = ({ pocket, userId, onDelete, onRename, onRemoveExpense, onRefetchPockets }: PocketCardProps) => {
  const [isEditingName, setIsEditingName] = useState(false)
  const [nameInput, setNameInput] = useState(pocket.name)
  const [isAssignOpen, setIsAssignOpen] = useState(false)
  const { t } = useTranslation()
  const navigate = useNavigate()

  const colors = COLOR_CONFIG[pocket.color]
  const total = pocket.expenses.reduce((sum, e) => sum + e.amount, 0)

  const handleConfirmRename = () => {
    if (nameInput.trim()) onRename(pocket.id, nameInput.trim())
    setIsEditingName(false)
  }

  const handleCancelRename = () => {
    setNameInput(pocket.name)
    setIsEditingName(false)
  }

  return (
    <div className={`flex flex-col bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 border-l-4 ${colors.border} overflow-hidden`}>
      <div className={`${colors.headerBg} px-5 py-4`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className={`p-2 rounded-lg shrink-0 ${colors.icon}`}>
              <Wallet size={18} />
            </div>

            {isEditingName ? (
              <div className="flex items-center gap-2 flex-1">
                <input
                  autoFocus
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleConfirmRename()
                    if (e.key === 'Escape') handleCancelRename()
                  }}
                  className="flex-1 text-sm font-semibold bg-white dark:bg-secondary-700 border border-secondary-200 dark:border-secondary-600 rounded-lg px-3 py-1.5 text-secondary-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-300 min-w-0"
                />
                <button onClick={handleConfirmRename} className="p-1.5 rounded-lg text-success hover:bg-green-100 transition-colors">
                  <Check size={15} />
                </button>
                <button onClick={handleCancelRename} className="p-1.5 rounded-lg text-error hover:bg-red-100 transition-colors">
                  <X size={15} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 flex-1 min-w-0">
                <h3 className="text-base font-semibold text-secondary-900 dark:text-white truncate">{pocket.name}</h3>
                <button
                  onClick={() => { setNameInput(pocket.name); setIsEditingName(true) }}
                  className="p-1 rounded text-secondary-400 hover:text-secondary-700 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors shrink-0"
                >
                  <Pencil size={12} />
                </button>
              </div>
            )}
          </div>

          <button
            onClick={() => onDelete(pocket.id)}
            className="p-1.5 rounded-lg text-secondary-400 hover:text-error hover:bg-red-50 transition-colors shrink-0"
          >
            <Trash2 size={15} />
          </button>
        </div>

        <div className="mt-3 flex items-end justify-between">
          <div>
            <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-0.5">
              {pocket.expenses.length} gasto{pocket.expenses.length !== 1 ? 's' : ''}
            </p>
            <p className={`text-2xl font-bold ${colors.text}`}>{formatCOP(total)}</p>
          </div>
          <button
            onClick={() => setIsAssignOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-secondary-600 dark:text-secondary-300 bg-white/70 dark:bg-secondary-700/70 hover:bg-white dark:hover:bg-secondary-700 rounded-lg border border-secondary-200 dark:border-secondary-600 transition-colors"
          >
            <Settings2 size={13} />
            {t('pockets.manage')}
          </button>
        </div>
      </div>

      <div className="flex-1 px-5 py-4 space-y-2">
        {pocket.expenses.length === 0 && (
          <p className="text-sm text-secondary-400 text-center py-4">{t('pockets.noExpenses')}</p>
        )}

        {pocket.expenses.map((expense) => (
          <div
            key={expense.id}
            className="flex items-center justify-between gap-2 p-2.5 bg-secondary-50 dark:bg-secondary-700 rounded-lg border border-secondary-100 dark:border-secondary-600 group"
          >
            <div className="flex items-center gap-2 min-w-0">
              {expense.type === 'goal'
                ? <Target size={13} className="text-violet-400 shrink-0" />
                : <ShoppingBag size={13} className="text-secondary-400 shrink-0" />
              }
              <span className="text-sm text-secondary-700 dark:text-secondary-200 truncate">{expense.name}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-sm font-medium text-secondary-800 dark:text-white">{formatCOP(expense.amount)}</span>
              <button
                onClick={() => onRemoveExpense(pocket.id, expense.id)}
                className="p-1 rounded text-secondary-300 hover:text-error hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
              >
                <X size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="px-5 py-3 border-t border-secondary-100 dark:border-secondary-700">
        <button
          onClick={() => navigate('/transactions')}
          className="flex items-center gap-1 text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
        >
          Ver transacciones
          <ArrowRight size={11} />
        </button>
      </div>

      {isAssignOpen && (
        <PocketAssignModal
          pocket={pocket}
          userId={userId}
          onClose={() => setIsAssignOpen(false)}
          onAssigned={() => {
            onRefetchPockets()
          }}
        />
      )}
    </div>
  )
}

export default PocketCard;