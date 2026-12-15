import { useState } from 'react'
import { CreditCard, Receipt, Calendar, TrendingUp, Target, CalendarClock, HelpCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import ScheduledExpenses from './scheduled/ScheduledExpenses'
import VariableExpenses from './variable/VariableExpenses'
import CategoryBreakdown from './CategoryBreakdown'
import SalaryProgress from './SalaryProgress'
import DebtBudgetTable from './DebtBudgetTable'
import GoalsBudgetTable from './GoalsBudgetTable'
import BudgetComparison from './BudgetComparison'
import PlanningView from './PlanningView'
import { useExpenses } from '../hooks/useExpenses'
import { useDebts } from '../../debts/hooks/useDebts'
import { useGoals } from '../../goals/hooks/useGoals'
import { useTutorial } from '../../tutorials/useTutorial'
import TutorialModal from '../../tutorials/TutorialModal'

import type { CategoryDisplayItem } from '../api/expenses.adapter'

type ExpensesTab = 'budgets' | 'planning'

const Expenses = () => {
  const { t } = useTranslation()
  const [tab, setTab] = useState<ExpensesTab>('budgets')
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
            onClick={() => setTab('budgets')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-all ${tab === 'budgets' ? 'bg-white dark:bg-secondary-600 text-secondary-900 dark:text-white shadow-sm' : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200'}`}
          >
            <Receipt size={14} />
            Este mes
          </button>
          <button
            onClick={() => setTab('planning')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-all ${tab === 'planning' ? 'bg-white dark:bg-secondary-600 text-secondary-900 dark:text-white shadow-sm' : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200'}`}
          >
            <CalendarClock size={14} />
            Planificar
          </button>
        </div>
      </div>

      {tab === 'planning' && <PlanningView />}

      {tab === 'budgets' && <>
        <SalaryProgress totalExpenses={grandTotal} />

        <BudgetComparison />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
        </div>

        <CategoryBreakdown debtCategory={debtCategory} goalsCategory={goalsCategory} />

        <ScheduledExpenses
          expenses={scheduledExpenses}
          setExpenses={setScheduledExpenses}
        />

        <DebtBudgetTable />

        <GoalsBudgetTable />

        <VariableExpenses
          expenses={variableExpenses}
          setExpenses={setVariableExpenses}
        />
      </>}
    </div>
  )
}

export default Expenses
