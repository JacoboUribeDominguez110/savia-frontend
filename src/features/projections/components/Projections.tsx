import { useState, useMemo, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSelector, useDispatch } from 'react-redux'

import type { AppDispatch, RootState } from '../../../store'
import { fetchProjections } from '../store/projectionsSlice'
import { catStatus } from '../utils'
import type { CatHealthItem, ProjectionPoint } from '../types'

import StatsSummary from './StatsSummary'
import ScenarioSimulator from './ScenarioSimulator'
import ProjectionChart from './ProjectionChart'
import GoalCalculator from './GoalCalculator'
import CategoryHealth from './CategoryHealth'

const PageHeader = ({ subtitle }: { subtitle?: string }) => {
  const { t } = useTranslation()
  return (
    <div>
      <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">{t('projections.title')}</h1>
      {subtitle && <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-0.5">{subtitle}</p>}
    </div>
  )
}

const Projections = () => {
  const { t } = useTranslation()
  const dispatch = useDispatch<AppDispatch>()
  const { data, loading, error } = useSelector((s: RootState) => s.projections)

  const [incomeBoost, setIncomeBoost] = useState(0)
  const [expenseCut, setExpenseCut] = useState(0)

  useEffect(() => {
    dispatch(fetchProjections())
  }, [dispatch])

  const baseIncome = data?.summary.income ?? 0
  const baseExpenses = data?.summary.expenses ?? 0
  const baseFree = data?.summary.free_money ?? 0
  const savingsRate = data?.summary.savings_rate ?? 0

  const simIncome = baseIncome * (1 + incomeBoost / 100)
  const simExpenses = baseExpenses * (1 - expenseCut / 100)
  const simFree = simIncome - simExpenses
  const isModified = incomeBoost !== 0 || expenseCut !== 0
  const projectionData = useMemo<ProjectionPoint[]>(
    () => (data?.savingsProjection.points ?? []).map((point, i) => ({
      month: point.month,
      base: point.accumulated,
      simulated: point.accumulated + (simFree - baseFree) * (i + 1),
    })),
    [data, baseFree, simFree],
  )

  const catHealth = useMemo<CatHealthItem[]>(
    () => (data?.categoryAnalysis.items ?? [])
      .map((item) => ({
        id: item.id,
        name: item.name,
        total: item.total,
        pct: item.percentage,
        status: catStatus(item.percentage),
      }))
      .sort((a, b) => b.pct - a.pct),
    [data],
  )

  if (error) return (
    <div className="flex flex-col gap-6">
      <PageHeader />
      <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-8 text-center">
        <p className="text-sm font-medium text-secondary-700 dark:text-secondary-200 mb-1">{t('projections.errorLoading')}</p>
        <p className="text-xs text-secondary-400 mb-4">{error}</p>
        <button
          onClick={() => dispatch(fetchProjections())}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
        >
          {t('projections.retry')}
        </button>
      </div>
    </div>
  )

  if (loading || !data) return (
    <div className="flex flex-col gap-6">
      <PageHeader subtitle={t('projections.loadingSubtitle')} />
      <div className="flex items-center justify-center py-24">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent" />
      </div>
    </div>
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader subtitle={t('projections.subtitle')} />

      <StatsSummary
        baseIncome={baseIncome}
        baseExpenses={baseExpenses}
        baseFree={baseFree}
        savingsRate={savingsRate}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ScenarioSimulator
          baseIncome={baseIncome}
          baseExpenses={baseExpenses}
          baseFree={baseFree}
          simIncome={simIncome}
          simExpenses={simExpenses}
          simFree={simFree}
          incomeBoost={incomeBoost}
          expenseCut={expenseCut}
          isModified={isModified}
          onIncomeBoostChange={setIncomeBoost}
          onExpenseCutChange={setExpenseCut}
        />
        <ProjectionChart
          data={projectionData}
          baseFree={baseFree}
          simFree={simFree}
          isModified={isModified}
          at6Months={data.savingsProjection.at_6_months}
          at12Months={data.savingsProjection.at_12_months}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <GoalCalculator
          baseFree={baseFree}
          simFree={simFree}
          isModified={isModified}
        />
        <CategoryHealth items={catHealth} />
      </div>
    </div>
  )
}

export default Projections
