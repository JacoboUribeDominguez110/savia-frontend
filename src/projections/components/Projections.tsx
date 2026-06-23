import { useState, useMemo } from 'react'
import { useSelector } from 'react-redux'

import type { RootState } from '../../store'
import { getMonthLabel, catStatus } from '../utils'
import type { CatHealthItem, ProjectionPoint } from '../types'

import StatsSummary from './StatsSummary'
import ScenarioSimulator from './ScenarioSimulator'
import ProjectionChart from './ProjectionChart'
import GoalCalculator from './GoalCalculator'
import CategoryHealth from './CategoryHealth'

const Projections = () => {
  const salary            = useSelector((s: RootState) => s.salary.salary)
  const scheduledExpenses = useSelector((s: RootState) => s.expenses.scheduledExpenses)
  const variableExpenses  = useSelector((s: RootState) => s.expenses.variableExpenses)
  const categories        = useSelector((s: RootState) => s.categories.categories)

  const [incomeBoost, setIncomeBoost] = useState(0)
  const [expenseCut,  setExpenseCut]  = useState(0)

  // ─── Base figures ─────────────────────────────────────────────────────────────
  const baseIncome = Number(salary?.amount ?? 0)

  const scheduledTotal = useMemo(
    () => scheduledExpenses.reduce((sum, e) => sum + Number(e.amount), 0),
    [scheduledExpenses],
  )
  const variableTotal = useMemo(
    () => variableExpenses.reduce((sum, e) => sum + Number(e.total), 0),
    [variableExpenses],
  )

  const baseExpenses  = scheduledTotal + variableTotal
  const baseFree      = baseIncome - baseExpenses
  const savingsRate   = baseIncome > 0 ? (baseFree / baseIncome) * 100 : 0

  // ─── Simulation ───────────────────────────────────────────────────────────────
  const simIncome   = baseIncome   * (1 + incomeBoost / 100)
  const simExpenses = baseExpenses * (1 - expenseCut  / 100)
  const simFree     = simIncome - simExpenses
  const isModified  = incomeBoost !== 0 || expenseCut !== 0

  // ─── 12-month projection ──────────────────────────────────────────────────────
  const projectionData = useMemo<ProjectionPoint[]>(
    () => Array.from({ length: 12 }, (_, i) => ({
      month:     getMonthLabel(i + 1),
      base:      Math.max(0, baseFree) * (i + 1),
      simulated: Math.max(0, simFree)  * (i + 1),
    })),
    [baseFree, simFree],
  )

  // ─── Category health ──────────────────────────────────────────────────────────
  const catHealth = useMemo<CatHealthItem[]>(
    () => categories
      .map((cat) => {
        const total = cat.expenses.reduce((sum, e) => sum + e.total, 0)
        const pct   = baseIncome > 0 ? (total / baseIncome) * 100 : 0
        return { id: cat.id, name: cat.name, total, pct, status: catStatus(pct) }
      })
      .sort((a, b) => b.pct - a.pct),
    [categories, baseIncome],
  )

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">Proyecciones Financieras</h1>
        <p className="text-sm text-secondary-500 mt-0.5">
          Simula escenarios y descubre tu capacidad real de ahorro
        </p>
      </div>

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
