import { useEffect, useState } from 'react'
import { CreditCard, Receipt, Calendar, TrendingUp, Target, CalendarClock, HelpCircle, ChevronLeft, ChevronRight, ChevronDown, BarChart2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import ScheduledExpenses from './scheduled/ScheduledExpenses'
import VariableExpenses from './variable/VariableExpenses'
import CategoryBreakdown from './CategoryBreakdown'
import SalaryProgress from './SalaryProgress'
import DebtBudgetTable from './DebtBudgetTable'
import GoalsBudgetTable from './GoalsBudgetTable'
import BudgetComparison from './BudgetComparison'
import SnapshotEditor from './SnapshotEditor'
import PlanningView from './PlanningView'
import IncomeDistributor from './IncomeDistributor'
import BudgetHistoryView from './BudgetHistoryView'
import { useExpenses } from '../hooks/useExpenses'
import { useComparison } from '../hooks/useComparison'
import { useDebts } from '../../debts/hooks/useDebts'
import { useGoals } from '../../goals/hooks/useGoals'
import { useTutorial } from '../../tutorials/useTutorial'
import TutorialModal from '../../tutorials/TutorialModal'

import type { CategoryDisplayItem } from '../api/expenses.adapter'

type ExpensesTab = 'budgets' | 'planning' | 'history'

const MAX_MONTHS = 12

const getMonthYear = (index: number): string => {
  const now = new Date()
  const d = new Date(now.getFullYear(), now.getMonth() - index, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

const getMonthLabel = (index: number): string => {
  const now = new Date()
  const d = new Date(now.getFullYear(), now.getMonth() - index, 1)
  const raw = d.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })
  return raw.charAt(0).toUpperCase() + raw.slice(1)
}

const Expenses = () => {
  const { t } = useTranslation()
  const [tab, setTab] = useState<ExpensesTab>(() => {
    try {
      const stored = sessionStorage.getItem('savia_expenses_tab') as ExpensesTab | null
      return stored === 'budgets' || stored === 'planning' || stored === 'history' ? stored : 'budgets'
    } catch { return 'budgets' }
  })
  const handleTabChange = (t: ExpensesTab) => {
    setTab(t)
    try { sessionStorage.setItem('savia_expenses_tab', t) } catch { /* noop */ }
  }
  const [monthIndex, setMonthIndex] = useState(0)
  const [comparisonRefreshKey, setComparisonRefreshKey] = useState(0)
  const [showComparison, setShowComparison] = useState(() => monthIndex !== 0)
  useEffect(() => { setShowComparison(monthIndex !== 0) }, [monthIndex])
  const tutorial = useTutorial('budget')
  const { scheduledExpenses, variableExpenses, setScheduledExpenses, setVariableExpenses } = useExpenses()
  const { debts, monthlyPaymentTotal } = useDebts()
  const { columns: goalColumns } = useGoals()

  const allGoals = [...goalColumns.short, ...goalColumns.medium, ...goalColumns.long]
  const goalsMonthlyTotal = allGoals.filter(g => g.isActive).reduce((sum, g) => sum + (g.monthlySavings ?? 0), 0)
  const activeGoalsCount = allGoals.filter(g => g.isActive && (g.monthlySavings ?? 0) > 0).length

  const totalScheduled = scheduledExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0)
  const totalVariable = variableExpenses.reduce((sum, expense) => sum + parseFloat(expense ? (Number(expense.unit_value) * expense.quantity).toString() : '0'), 0)
  const grandTotal = totalScheduled + totalVariable + monthlyPaymentTotal + goalsMonthlyTotal

  const debtCategory: CategoryDisplayItem | undefined = monthlyPaymentTotal > 0 ? {
    id: -1,
    name: 'Deudas',
    total: monthlyPaymentTotal,
    percentage: 0,
    expenses: debts
      .filter(d => d.monthly_payment > 0)
      .map(d => ({ name: d.name, type: 'scheduled' as const, value: d.monthly_payment })),
    icon: CreditCard,
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    barColor: 'bg-red-500',
  } : undefined

  const goalsCategory: CategoryDisplayItem | undefined = goalsMonthlyTotal > 0 ? {
    id: -2,
    name: 'Objetivos',
    total: goalsMonthlyTotal,
    percentage: 0,
    expenses: allGoals
      .filter(g => (g.monthlySavings ?? 0) > 0)
      .map(g => ({ name: g.title, type: 'scheduled' as const, value: g.monthlySavings! })),
    icon: Target,
    color: 'text-violet-600',
    bgColor: 'bg-violet-50',
    barColor: 'bg-violet-500',
  } : undefined

  const selectedMonthYear = getMonthYear(monthIndex)
  const selectedMonthLabel = getMonthLabel(monthIndex)
  const isCurrentMonth = monthIndex === 0

  const { data: comparisonData } = useComparison(selectedMonthYear, comparisonRefreshKey)
  const salaryPeriod: `month:${string}` = `month:${selectedMonthYear}`
  const salaryTotalExpenses = isCurrentMonth ? grandTotal : (comparisonData?.total_spent ?? 0)

  return (
    <div className="space-y-8">
      {tutorial.isOpen && tutorial.config && (
        <TutorialModal
          config={tutorial.config}
          step={tutorial.step}
          onNext={tutorial.next}
          onPrev={tutorial.prev}
          onClose={tutorial.close}
        />
      )}
      <div className="flex items-end justify-between">
        <div className="flex items-center gap-2">
          <div>
            <h2 className="text-3xl font-bold text-secondary-900 dark:text-white mb-2">{t('expenses.title')}</h2>
            <p className="text-secondary-600 dark:text-secondary-400">{t('expenses.subtitle')}</p>
          </div>
          <button
            onClick={tutorial.open}
            className="p-1.5 text-secondary-300 dark:text-secondary-600 hover:text-primary-500 dark:hover:text-primary-400 transition-colors self-start mt-1"
            title="Cómo usar Presupuestos"
          >
            <HelpCircle size={18} />
          </button>
        </div>
        <div className="flex items-center gap-1 p-1 bg-secondary-100 dark:bg-secondary-700 rounded-xl">
          <button
            onClick={() => handleTabChange('budgets')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-all ${tab === 'budgets' ? 'bg-white dark:bg-secondary-600 text-secondary-900 dark:text-white shadow-sm' : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200'}`}
          >
            <Receipt size={14} />
            Este mes
          </button>
          <button
            onClick={() => handleTabChange('planning')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-all ${tab === 'planning' ? 'bg-white dark:bg-secondary-600 text-secondary-900 dark:text-white shadow-sm' : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200'}`}
          >
            <CalendarClock size={14} />
            Planificar
          </button>
          <button
            onClick={() => handleTabChange('history')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-all ${tab === 'history' ? 'bg-white dark:bg-secondary-600 text-secondary-900 dark:text-white shadow-sm' : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200'}`}
          >
            <BarChart2 size={14} />
            Histórico
          </button>
        </div>
      </div>

      {tab === 'planning' && <PlanningView />}

      {tab === 'history' && <BudgetHistoryView />}

      {tab === 'budgets' && <>
        {/* Month navigator */}
        <div className="flex items-center justify-between bg-secondary-50 dark:bg-secondary-800/50 rounded-xl px-4 py-2.5 border border-secondary-100 dark:border-secondary-700">
          <button
            onClick={() => setMonthIndex(i => Math.min(i + 1, MAX_MONTHS - 1))}
            disabled={monthIndex >= MAX_MONTHS - 1}
            className="p-1 rounded-lg hover:bg-secondary-200 dark:hover:bg-secondary-600 text-secondary-500 dark:text-secondary-400 disabled:opacity-30 transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300 capitalize">
            {selectedMonthLabel}
          </span>
          <button
            onClick={() => setMonthIndex(i => Math.max(i - 1, 0))}
            disabled={isCurrentMonth}
            className="p-1 rounded-lg hover:bg-secondary-200 dark:hover:bg-secondary-600 text-secondary-500 dark:text-secondary-400 disabled:opacity-30 transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <IncomeDistributor monthYear={selectedMonthYear} />

        <SalaryProgress totalExpenses={salaryTotalExpenses} period={salaryPeriod} />

        {isCurrentMonth ? (
          <div>
            <button
              onClick={() => setShowComparison(v => !v)}
              className="w-full flex items-center justify-between px-4 py-2.5 bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 text-sm font-medium text-secondary-600 dark:text-secondary-400 hover:border-secondary-300 dark:hover:border-secondary-600 transition-colors"
            >
              <span>Comparativa del mes</span>
              <ChevronDown size={16} className={`transition-transform ${showComparison ? 'rotate-180' : ''}`} />
            </button>
            {showComparison && <div className="mt-2"><BudgetComparison monthYear={selectedMonthYear} refreshKey={comparisonRefreshKey} /></div>}
          </div>
        ) : (
          <BudgetComparison
            monthYear={selectedMonthYear}
            refreshKey={comparisonRefreshKey}
          />
        )}

        {isCurrentMonth && <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-6 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-secondary-600 dark:text-secondary-400 uppercase tracking-wide">{t('expenses.scheduledBudgets')}</h3>
              <div className="bg-info/10 p-2 rounded-lg">
                <Calendar size={20} className="text-info" />
              </div>
            </div>
            <p className="text-3xl font-bold text-info mb-1">${(totalScheduled + monthlyPaymentTotal + goalsMonthlyTotal).toLocaleString()}</p>
            <p className="text-sm text-secondary-500 dark:text-secondary-400">
              {t('expenses.scheduledCount', { scheduled: scheduledExpenses.length, debts: debts.filter(d => d.monthly_payment > 0).length, goals: activeGoalsCount })}
            </p>
          </div>

          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-6 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-secondary-600 dark:text-secondary-400 uppercase tracking-wide">{t('expenses.variableBudgets')}</h3>
              <div className="bg-accent/10 p-2 rounded-lg">
                <TrendingUp size={20} className="text-accent-600" />
              </div>
            </div>
            <p className="text-3xl font-bold text-accent-600 mb-1">${totalVariable.toLocaleString()}</p>
            <p className="text-sm text-secondary-500 dark:text-secondary-400">{t('expenses.variableCount', { count: variableExpenses.length })}</p>
          </div>

          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-6 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-secondary-600 dark:text-secondary-400 uppercase tracking-wide">{t('expenses.totalBudgets')}</h3>
              <div className="bg-error/10 p-2 rounded-lg">
                <Receipt size={20} className="text-error" />
              </div>
            </div>
            <p className="text-3xl font-bold text-error mb-1">${grandTotal.toLocaleString()}</p>
            <p className="text-sm text-secondary-500 dark:text-secondary-400">{t('expenses.monthlyTotal')}</p>
          </div>
        </div>}

        {isCurrentMonth && <CategoryBreakdown debtCategory={debtCategory} goalsCategory={goalsCategory} />}

        {isCurrentMonth && <>
          <ScheduledExpenses
            expenses={scheduledExpenses}
            setExpenses={setScheduledExpenses}
            monthYear={selectedMonthYear}
          />

          <DebtBudgetTable />

          <GoalsBudgetTable />

          <VariableExpenses
            expenses={variableExpenses}
            setExpenses={setVariableExpenses}
          />
        </>}

        {!isCurrentMonth && <>
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-6">
            <div className="flex items-center space-x-3 mb-2">
              <div className="bg-info/10 p-2 rounded-lg">
                <Calendar size={20} className="text-info" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">{t('expenses.scheduledBudgets')}</h3>
                <p className="text-sm text-secondary-600 dark:text-secondary-400 capitalize">{selectedMonthLabel}</p>
              </div>
            </div>
            <SnapshotEditor
              monthYear={selectedMonthYear}
              budgetType="scheduled"
              onSaved={() => setComparisonRefreshKey(k => k + 1)}
            />
          </div>

          <DebtBudgetTable />

          <GoalsBudgetTable />

          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-6">
            <div className="flex items-center space-x-3 mb-2">
              <div className="bg-accent/10 p-2 rounded-lg">
                <TrendingUp size={20} className="text-accent-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">{t('expenses.variableBudgets')}</h3>
                <p className="text-sm text-secondary-600 dark:text-secondary-400 capitalize">{selectedMonthLabel}</p>
              </div>
            </div>
            <SnapshotEditor
              monthYear={selectedMonthYear}
              budgetType="variable"
              onSaved={() => setComparisonRefreshKey(k => k + 1)}
            />
          </div>
        </>}
      </>}
    </div>
  )
}

export default Expenses
