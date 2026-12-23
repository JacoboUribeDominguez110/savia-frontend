import { useState } from 'react'
import { TrendingUp, TrendingDown, Minus, CreditCard, Target, ArrowRight, ChevronLeft, ChevronRight, Pencil } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useComparison } from '../hooks/useComparison'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import type { RootState } from '../../../store'
import BudgetTransactionsModal from './BudgetTransactionsModal'
import SnapshotEditor from './SnapshotEditor'
import type { ComparisonItem } from '../api/expenses.api'

type Status = 'over' | 'near' | 'ok' | 'unbudgeted' | 'unused'

function rowStatus(item: ComparisonItem): Status {
  if (item.percentage_used === null) return item.spent > 0 ? 'unbudgeted' : 'unused'
  if (item.percentage_used > 100) return 'over'
  if (item.percentage_used >= 80) return 'near'
  return 'ok'
}

const STATUS = {
  over:       { bar: 'bg-red-500',     badge: 'bg-red-50 text-red-700',     label: 'Excedido' },
  near:       { bar: 'bg-amber-400',   badge: 'bg-amber-50 text-amber-700', label: 'Límite' },
  ok:         { bar: 'bg-primary-500', badge: 'bg-primary-50 text-primary-700', label: 'Ok' },
  unbudgeted: { bar: 'bg-secondary-400', badge: 'bg-secondary-100 text-secondary-600', label: 'Sin presupuesto' },
  unused:     { bar: 'bg-secondary-200', badge: 'bg-secondary-50 text-secondary-500', label: 'Sin gasto' },
}

const SPECIAL_ICONS: Record<string, typeof CreditCard> = {
  'Deudas':          CreditCard,
  'Metas de ahorro': Target,
}

function CategoryDot({ color }: { color: string | null }) {
  return (
    <span
      className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
      style={{ backgroundColor: color ?? '#94a3b8' }}
    />
  )
}

function RowSkeleton() {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-secondary-100 dark:border-secondary-700 last:border-0 animate-pulse">
      <div className="w-2.5 h-2.5 rounded-full bg-secondary-100 dark:bg-secondary-700 shrink-0" />
      <div className="flex-1 h-3 bg-secondary-100 dark:bg-secondary-700 rounded w-32" />
      <div className="hidden sm:block w-20 h-3 bg-secondary-100 dark:bg-secondary-700 rounded" />
      <div className="hidden sm:block w-20 h-3 bg-secondary-100 dark:bg-secondary-700 rounded" />
      <div className="w-16 h-3 bg-secondary-100 dark:bg-secondary-700 rounded" />
    </div>
  )
}

function ComparisonRow({ item, onClick }: { item: ComparisonItem; onClick?: () => void }) {
  const { formatCurrency } = useUserPreferences()
  const status = rowStatus(item)
  const cfg = STATUS[status]
  const pct = item.percentage_used !== null ? Math.min(item.percentage_used, 100) : 0
  const SpecialIcon = SPECIAL_ICONS[item.category_name]

  const isClickable = !!onClick

  return (
    <div
      className={`flex items-center gap-3 py-3 border-b border-secondary-100 dark:border-secondary-700 last:border-0 ${isClickable ? 'cursor-pointer hover:bg-secondary-50 dark:hover:bg-secondary-700/40 -mx-6 px-6 transition-colors' : ''}`}
      onClick={onClick}
    >
      <div className="shrink-0">
        {SpecialIcon
          ? <SpecialIcon size={12} className="text-secondary-400 dark:text-secondary-500" />
          : <CategoryDot color={item.category_color} />
        }
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">{item.category_name}</p>
        {item.budgeted > 0 && (
          <div className="mt-1 w-full bg-secondary-100 dark:bg-secondary-700 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-1.5 rounded-full transition-all duration-500 ${cfg.bar}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
      </div>

      <div className="hidden sm:block w-24 text-right shrink-0">
        <p className="text-xs text-secondary-500 dark:text-secondary-400">Presupuestado</p>
        <p className="text-sm font-medium text-secondary-700 dark:text-secondary-300">
          {item.budgeted > 0 ? formatCurrency(item.budgeted) : '—'}
        </p>
      </div>

      <div className="hidden sm:block w-24 text-right shrink-0">
        <p className="text-xs text-secondary-500 dark:text-secondary-400">Gastado</p>
        <p className={`text-sm font-semibold ${status === 'over' ? 'text-red-600 dark:text-red-400' : 'text-secondary-900 dark:text-white'}`}>
          {item.spent > 0 ? formatCurrency(item.spent) : '—'}
        </p>
      </div>

      <div className="shrink-0 text-right min-w-[72px]">
        {item.percentage_used !== null ? (
          <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-full ${cfg.badge}`}>
            {item.percentage_used.toFixed(0)}%
          </span>
        ) : (
          <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${cfg.badge}`}>
            {cfg.label}
          </span>
        )}
      </div>

      <div className="shrink-0 w-5">
        {item.difference > 0 && item.budgeted > 0 && (
          <TrendingUp size={14} className="text-red-500" />
        )}
        {item.difference < 0 && (
          <TrendingDown size={14} className="text-primary-500" />
        )}
        {item.difference === 0 && item.budgeted > 0 && (
          <Minus size={14} className="text-secondary-400" />
        )}
      </div>
    </div>
  )
}

function buildMonthOptions(count = 12): { value: string; label: string }[] {
  const opts = []
  const now = new Date()
  for (let i = 0; i < count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })
    opts.push({ value, label })
  }
  return opts
}

const MONTH_OPTIONS = buildMonthOptions(12)

interface BudgetComparisonProps {
  monthYear?: string
  refreshKey?: number
}

const BudgetComparison = ({ monthYear: externalMonthYear, refreshKey: externalRefreshKey }: BudgetComparisonProps = {}) => {
  const isControlled = externalMonthYear !== undefined
  const [internalMonthIndex, setInternalMonthIndex] = useState(0)
  const [showEditor, setShowEditor] = useState(false)
  const [internalKey, setInternalKey] = useState(0)

  const { value: internalMonthYear, label: monthLabel } = MONTH_OPTIONS[internalMonthIndex]
  const monthYear = isControlled ? externalMonthYear : internalMonthYear
  const resolvedLabel = isControlled
    ? (() => {
        const found = MONTH_OPTIONS.find(o => o.value === externalMonthYear)
        return found?.label ?? externalMonthYear
      })()
    : monthLabel
  const isCurrentMonth = monthYear === MONTH_OPTIONS[0].value
  const comparisonKey = isControlled ? (externalRefreshKey ?? 0) : internalKey
  const { data, isLoading } = useComparison(monthYear, comparisonKey)
  const { formatCurrency } = useUserPreferences()
  const navigate = useNavigate()
  const salary = useSelector((state: RootState) => state.salary.salary)
  const salaryAmount = salary ? parseFloat(salary.amount) : null
  const [selectedCategory, setSelectedCategory] = useState<ComparisonItem | null>(null)

  const overBudgetCount = data?.rows.filter(r => rowStatus(r) === 'over').length ?? 0
  const totalDiff = data ? data.total_spent - data.total_budgeted : 0

  const handleSaved = isControlled ? undefined : () => setInternalKey(k => k + 1)

  return (
    <>
    <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-secondary-100 dark:border-secondary-700 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-secondary-900 dark:text-white">Comparativa del mes</h3>
          {/* Month navigator (only when uncontrolled) */}
          {!isControlled && (
            <div className="flex items-center gap-1 mt-1">
              <button
                onClick={() => { setInternalMonthIndex(i => Math.min(i + 1, MONTH_OPTIONS.length - 1)); setShowEditor(false) }}
                disabled={internalMonthIndex >= MONTH_OPTIONS.length - 1}
                className="p-0.5 rounded hover:bg-secondary-100 dark:hover:bg-secondary-700 text-secondary-400 disabled:opacity-30 transition-colors"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="text-xs text-secondary-500 dark:text-secondary-400 capitalize min-w-[110px] text-center">{resolvedLabel}</span>
              <button
                onClick={() => { setInternalMonthIndex(i => Math.max(i - 1, 0)); setShowEditor(false) }}
                disabled={internalMonthIndex === 0}
                className="p-0.5 rounded hover:bg-secondary-100 dark:hover:bg-secondary-700 text-secondary-400 disabled:opacity-30 transition-colors"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          )}
          {isControlled && (
            <p className="text-xs text-secondary-500 dark:text-secondary-400 capitalize mt-1">{resolvedLabel}</p>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {data && !isLoading && (
            <div className="flex items-center gap-4 text-right">
              <div>
                <p className="text-xs text-secondary-500 dark:text-secondary-400">Presupuestado</p>
                <p className="text-sm font-semibold text-secondary-700 dark:text-secondary-300">{formatCurrency(data.total_budgeted)}</p>
              </div>
              <div>
                <p className="text-xs text-secondary-500 dark:text-secondary-400">Gastado</p>
                <p className={`text-sm font-bold ${totalDiff > 0 ? 'text-red-600 dark:text-red-400' : 'text-primary-600'}`}>
                  {formatCurrency(data.total_spent)}
                </p>
              </div>
              {overBudgetCount > 0 && (
                <span className="bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs font-semibold px-2 py-1 rounded-full">
                  {overBudgetCount} excedido{overBudgetCount > 1 ? 's' : ''}
                </span>
              )}
            </div>
          )}

          {!isCurrentMonth && !isControlled && (
            <button
              onClick={() => setShowEditor(e => !e)}
              className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border transition-colors ${
                showEditor
                  ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700 text-amber-700 dark:text-amber-400'
                  : 'bg-secondary-50 dark:bg-secondary-700 border-secondary-200 dark:border-secondary-600 text-secondary-600 dark:text-secondary-300 hover:border-secondary-300'
              }`}
            >
              <Pencil size={12} />
              {showEditor ? 'Cerrar editor' : 'Editar presupuestos'}
            </button>
          )}
        </div>
      </div>

      {/* Snapshot editor (past months only, uncontrolled mode) */}
      {!isCurrentMonth && !isControlled && showEditor && (
        <div className="px-6 py-4 border-b border-secondary-100 dark:border-secondary-700 bg-amber-50/30 dark:bg-amber-900/5">
          <p className="text-xs text-amber-700 dark:text-amber-400 font-medium mb-1">
            Editar presupuestos de {resolvedLabel}
          </p>
          <p className="text-xs text-secondary-400 dark:text-secondary-500 mb-2">
            Los cambios afectan solo este mes y se marcan como "Editado retroactivamente".
          </p>
          <SnapshotEditor monthYear={monthYear} onSaved={handleSaved!} />
        </div>
      )}

      {/* Column headers */}
      <div className="hidden sm:flex items-center gap-3 px-6 py-2 bg-secondary-50 dark:bg-secondary-900 border-b border-secondary-100 dark:border-secondary-700">
        <div className="w-2.5 shrink-0" />
        <div className="flex-1 text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">Categoría</div>
        <div className="w-24 text-right text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">Presupuesto</div>
        <div className="w-24 text-right text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">Real</div>
        <div className="w-[72px] text-right text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">Uso</div>
        <div className="w-5 shrink-0" />
      </div>

      {/* Salary context strip */}
      {data && !isLoading && salaryAmount && salaryAmount > 0 && (() => {
        const totalBudgeted = data.total_budgeted
        const diff = salaryAmount - totalBudgeted
        const isOver = diff < 0
        const pct = Math.min((totalBudgeted / salaryAmount) * 100, 100)
        return (
          <div className="px-6 py-2.5 bg-secondary-50 dark:bg-secondary-900/50 border-b border-secondary-100 dark:border-secondary-700 flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 text-secondary-500 dark:text-secondary-400 shrink-0">
              <span>Salario:</span>
              <span className="font-semibold text-secondary-700 dark:text-secondary-300">{formatCurrency(salaryAmount)}</span>
            </div>
            <div className="flex-1 h-1.5 bg-secondary-200 dark:bg-secondary-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${isOver ? 'bg-red-400' : pct > 85 ? 'bg-amber-400' : 'bg-primary-500'}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className={`font-semibold shrink-0 ${isOver ? 'text-red-500 dark:text-red-400' : 'text-primary-600 dark:text-primary-400'}`}>
              {isOver ? '−' : '+'}{formatCurrency(Math.abs(diff))} {isOver ? 'sobre salario' : 'disponible'}
            </span>
          </div>
        )
      })()}

      {/* Rows */}
      <div className="px-6">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => <RowSkeleton key={i} />)
        ) : !data || data.rows.length === 0 ? (
          <p className="py-8 text-center text-sm text-secondary-400 dark:text-secondary-500">
            No hay datos de presupuesto para este mes
          </p>
        ) : (
          data.rows.map((row, i) => (
            <ComparisonRow
              key={row.category_id ?? `special-${i}`}
              item={row}
              onClick={row.category_id !== null ? () => setSelectedCategory(row) : undefined}
            />
          ))
        )}
      </div>

      {/* Footer link to full analysis */}
      <div className="px-6 py-3 border-t border-secondary-100 dark:border-secondary-700 flex justify-end">
        <button
          onClick={() => navigate('/transactions?tab=analysis')}
          className="flex items-center gap-1.5 text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
        >
          Ver análisis completo
          <ArrowRight size={13} />
        </button>
      </div>
    </div>

    {selectedCategory && (
      <BudgetTransactionsModal
        categoryId={selectedCategory.category_id}
        categoryName={selectedCategory.category_name}
        categoryColor={selectedCategory.category_color}
        onClose={() => setSelectedCategory(null)}
      />
    )}
    </>
  )
}

export default BudgetComparison
