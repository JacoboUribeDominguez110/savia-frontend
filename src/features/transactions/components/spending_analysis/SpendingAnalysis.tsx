import { useEffect, useMemo, useState } from 'react'
import { Calendar } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'

import { useSpendingAnalysis } from '../../hooks/useSpendingAnalysis'
import { fetchGoals } from '../../../goals/api/goals.api'
import { useDebts } from '../../../debts/hooks/useDebts'
import GlobalHealth from './GlobalHealth'
import CategoryBreakdown from './CategoryBreakdown'
import BudgetGrid from './BudgetGrid'
import DebtGrid from './DebtGrid'
import GoalGrid from './GoalGrid'
import BudgetDrilldownModal from './BudgetDrilldownModal'
import SpendingDestination from './SpendingDestination'
import MonthlyComparison from './MonthlyComparison'

import { generatePeriodOptions } from '../../types/transactions.types'
import type { TransactionPeriod } from '../../types/transactions.types'
import type { BudgetGridItem, DebtGridItem, GoalGridItem, TransferTarget } from '../../types/spending-analysis.types'

type SelectedItem =
    | { kind: 'budget'; item: BudgetGridItem }
    | { kind: 'debt';   item: DebtGridItem }
    | { kind: 'goal';   item: GoalGridItem }
    | { kind: 'owed' }
    | { kind: 'informal_loans' }
    | { kind: 'costo_financiero' }
    | { kind: 'sin_categoria' }
    | { kind: 'objetivos_personales' }
    | { kind: 'deudas_compromisos' }
    | { kind: 'category'; name: string }

const PERIOD_KEY = 'savia_analysis_period'

const SpendingAnalysis = () => {
    const [period, setPeriod] = useState<TransactionPeriod>(() => {
        const now = new Date()
        const fallback: TransactionPeriod = `month:${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
        try {
            const stored = sessionStorage.getItem(PERIOD_KEY) as TransactionPeriod
            const valid = generatePeriodOptions().map(o => o.value as string)
            return stored && valid.includes(stored) ? stored : fallback
        } catch { return fallback }
    })

    useEffect(() => {
        try { sessionStorage.setItem(PERIOD_KEY, period) } catch { /* noop */ }
    }, [period])
    const [selected, setSelected] = useState<SelectedItem | null>(null)
    const { globalHealth, categoryBreakdown, budgetGrid, debtGrid, goalGrid, owedPaymentsTotal, isLoading, error } = useSpendingAnalysis(period)
    const { owedItems } = useDebts()
    const informalLoansCount = useMemo(
        () => owedItems.reduce((sum, o) => sum + (o.linked_transaction_ids?.length ?? 0), 0),
        [owedItems]
    )

    const { data: allGoalsData } = useQuery({
        queryKey: ['goals'],
        queryFn: () => fetchGoals().then(r => r.data),
        staleTime: 30_000,
    })
    const allActiveGoals = (allGoalsData ?? []).filter(g => g.is_active)

    const periodLabel = generatePeriodOptions().find(o => o.value === period)?.label ?? ''

    const availableTargets = useMemo<TransferTarget[]>(() => {
        const goalGridIds = new Set(goalGrid.map(g => String(g.goal_id)))
        const extraGoals = allActiveGoals
            .filter(g => !goalGridIds.has(g.id))
            .map(g => ({ type: 'goal' as const, id: g.id, name: g.title }))
        return [
            ...budgetGrid.map(b => ({ type: 'budget' as const, id: b.budget_id, name: b.name })),
            ...debtGrid.map(d  => ({ type: 'debt'   as const, id: d.debt_id,   name: d.name })),
            ...goalGrid.map(g  => ({ type: 'goal'   as const, id: g.goal_id,   name: g.name })),
            ...extraGoals,
        ]
    }, [budgetGrid, debtGrid, goalGrid, allActiveGoals])

    const modalProps = selected ? (() => {
        if (selected.kind === 'budget') return {
            title: selected.item.name,
            subtitle: selected.item.category,
            filterField: 'budget_id' as const,
            filterId: selected.item.budget_id,
            filterOwedItems: false,
        }
        if (selected.kind === 'debt') return {
            title: selected.item.name,
            subtitle: `Deuda · ${selected.item.category}`,
            filterField: 'debt_id' as const,
            filterId: selected.item.debt_id,
            filterOwedItems: false,
        }
        if (selected.kind === 'owed') return {
            title: 'Pagos de deudas',
            subtitle: 'Deudas informales',
            filterOwedItems: true as const,
        }
        if (selected.kind === 'informal_loans') return {
            title: 'Préstamos informales',
            subtitle: 'Movimientos vinculados a cobros pendientes',
            filterInformalLoans: true as const,
            filterOwedItems: false as const,
        }
        if (selected.kind === 'costo_financiero') return {
            title: 'Costo financiero',
            subtitle: 'Cargos importados de extractos TC',
            filterCostoFinanciero: true as const,
        }
        if (selected.kind === 'sin_categoria') return {
            title: 'Sin categoría',
            subtitle: 'Gastos sin presupuesto, deuda ni objetivo asignado',
            filterSinCategoria: true as const,
        }
        if (selected.kind === 'objetivos_personales') return {
            title: 'Objetivos personales',
            subtitle: 'Aportes a objetivos de ahorro',
            filterDiscrecional: true as const,
        }
        if (selected.kind === 'deudas_compromisos') return {
            title: 'Deudas / Compromisos',
            subtitle: 'Pagos realizados a deudas',
            filterDeudasCompromisos: true as const,
        }
        if (selected.kind === 'category') return {
            title: selected.name,
            subtitle: 'Gastos por categoría',
            filterCategoryName: selected.name,
        }
        return {
            title: selected.item.name,
            subtitle: `Objetivo · ${selected.item.term}`,
            filterField: 'goal_id' as const,
            filterId: selected.item.goal_id,
            filterOwedItems: false,
        }
    })() : null

    if (isLoading) return (
        <div className="space-y-4">
            <div className="h-10 bg-secondary-100 rounded-xl animate-pulse w-48 ml-auto" />
            <div className="h-36 bg-secondary-100 rounded-2xl animate-pulse" />
            <div className="h-48 bg-secondary-100 rounded-xl animate-pulse" />
            <div className="h-64 bg-secondary-100 rounded-xl animate-pulse" />
        </div>
    )

    if (error || !globalHealth) return (
        <div className="text-center py-12 text-secondary-500 text-sm">
            No se pudo cargar el análisis de gastos
        </div>
    )

    return (
        <div className="space-y-4">
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-secondary-900 dark:text-white">Análisis de Gastos</h2>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400">
                        {periodLabel} — en qué estás gastando tu dinero
                    </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    <Calendar size={14} className="text-secondary-400" />
                    <select
                        value={period}
                        onChange={e => setPeriod(e.target.value as TransactionPeriod)}
                        className="text-sm border border-secondary-200 dark:border-secondary-700 rounded-lg px-3 py-1.5 bg-white dark:bg-secondary-800 text-secondary-700 dark:text-secondary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent cursor-pointer"
                    >
                        {generatePeriodOptions().map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                </div>
            </div>

            <GlobalHealth data={globalHealth} />
            <SpendingDestination budgetGrid={budgetGrid} debtGrid={debtGrid} goalGrid={goalGrid} />
            <MonthlyComparison defaultPeriod={period} />
            <CategoryBreakdown
                categories={categoryBreakdown}
                totalSpent={globalHealth.spending_total}
                onCategoryClick={name => {
                    if (name === 'Costo financiero') setSelected({ kind: 'costo_financiero' })
                    else if (name === 'Sin categoría') setSelected({ kind: 'sin_categoria' })
                    else if (name === 'Objetivos personales') setSelected({ kind: 'objetivos_personales' })
                    else if (name === 'Deudas / Compromisos') setSelected({ kind: 'deudas_compromisos' })
                    else setSelected({ kind: 'category', name })
                }}
            />
            <BudgetGrid budgets={budgetGrid} onBudgetClick={item => setSelected({ kind: 'budget', item })} />
            <DebtGrid  debts={debtGrid}    onDebtClick={item  => setSelected({ kind: 'debt',   item })} owedPaymentsTotal={owedPaymentsTotal} onOwedPaymentsClick={() => setSelected({ kind: 'owed' })} informalLoansCount={informalLoansCount} onInformalLoansClick={() => setSelected({ kind: 'informal_loans' })} />
            <GoalGrid  goals={goalGrid}    onGoalClick={item  => setSelected({ kind: 'goal',   item })} />

            {selected && modalProps && (
                <BudgetDrilldownModal
                    {...modalProps}
                    period={period}
                    availableTargets={availableTargets}
                    onClose={() => setSelected(null)}
                />
            )}
        </div>
    )
}

export default SpendingAnalysis
