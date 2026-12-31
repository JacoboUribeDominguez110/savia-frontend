import { useState, useCallback, useRef, useEffect } from 'react'
import { CalendarClock, ArrowRight, TrendingUp, TrendingDown, Check, Loader2, AlertCircle, Eye, EyeOff, ChevronDown, ChevronUp, Plus, X, CreditCard, Target, SlidersHorizontal, Wallet } from 'lucide-react'
import { createPortal } from 'react-dom'
import { useSelector, useDispatch } from 'react-redux'
import { useQuery } from '@tanstack/react-query'
import { useExpenses } from '../hooks/useExpenses'
import { useBudgetPlans } from '../hooks/useBudgetPlans'
import { useDebtPlannerOverrides } from '../hooks/useDebtPlannerOverrides'
import { useGoalPlannerOverrides } from '../hooks/useGoalPlannerOverrides'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import { useDebts } from '../../debts/hooks/useDebts'
import { useGoals } from '../../goals/hooks/useGoals'
import IncomeDistributor from './IncomeDistributor'
import { IdeasPlannerSection } from './GoalsBudgetTable'
import { getBalanceAccumulated } from '../../dashboard/api/dashboard.api'
import { updateBalanceAdjustment } from '../../profile/api/profile.api'
import { setBalanceAdjustment } from '../../auth/store/auth.slice'
import type { RootState } from '../../../store'

const nextMonthYear = (): string => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString().slice(0, 7)
}

const nextMonthLabel = (): string => {
    const now = new Date()
    const next = new Date(now.getFullYear(), now.getMonth() + 1, 1)
    return next.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })
}

interface BudgetRow {
    id: number
    type: 'scheduled' | 'variable'
    name: string
    categoryName: string
    currentAmount: number
}

interface AmountInputProps {
    value: string
    onChange: (v: string) => void
    onBlur: () => void
}

const AmountInput = ({ value, onChange, onBlur }: AmountInputProps) => (
    <input
        type="number"
        min="0"
        step="1000"
        value={value}
        onChange={e => onChange(e.target.value)}
        onBlur={onBlur}
        className="w-32 px-2 py-1.5 text-sm text-right border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
    />
)

const PlanningView = () => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const authUser = useSelector((state: RootState) => state.auth.user)
    const dispatch = useDispatch()
    const { scheduledExpenses, variableExpenses, isLoading: expensesLoading } = useExpenses()
    const monthYear = nextMonthYear()
    const { planMap, isLoading: plansLoading, upsertPlan, applyPlan, isApplying, applyError } = useBudgetPlans(monthYear)
    const { formatCurrency } = useUserPreferences()

    const { debts } = useDebts()
    const { overrides: debtOverrides, setOverride: setDebtOverride } = useDebtPlannerOverrides(monthYear)
    const { overrides: goalOverrides, setOverride: setGoalOverride } = useGoalPlannerOverrides(monthYear)
    const { columns: goalColumns } = useGoals()

    const [debtLocalAmounts, setDebtLocalAmounts] = useState<Record<string, string>>({})
    const [goalLocalAmounts, setGoalLocalAmounts] = useState<Record<string, string>>({})
    const [localAmounts, setLocalAmounts] = useState<Record<string, string>>({})
    const [applied, setApplied] = useState(false)
    const [hiddenKeys, setHiddenKeys] = useState<Set<string>>(() => {
        try { const s = localStorage.getItem(`savia_plan_hidden_budgets_${nextMonthYear()}`); return s ? new Set(JSON.parse(s)) : new Set() } catch { return new Set() }
    })
    const [hiddenDebtKeys, setHiddenDebtKeys] = useState<Set<string>>(() => {
        try { const s = localStorage.getItem(`savia_plan_hidden_debts_${nextMonthYear()}`); return s ? new Set(JSON.parse(s)) : new Set() } catch { return new Set() }
    })
    const [hiddenGoalKeys, setHiddenGoalKeys] = useState<Set<string>>(() => {
        try { const s = localStorage.getItem(`savia_plan_hidden_goals_${nextMonthYear()}`); return s ? new Set(JSON.parse(s)) : new Set() } catch { return new Set() }
    })
    const [deletedGoalKeys, setDeletedGoalKeys] = useState<Set<string>>(() => {
        try { const s = localStorage.getItem(`savia_plan_deleted_goals_${nextMonthYear()}`); return s ? new Set(JSON.parse(s)) : new Set() } catch { return new Set() }
    })
    const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set())
    const [hypotheticalGoals, setHypotheticalGoals] = useState<{ id: string; name: string; amount: number }[]>([])
    const [distributionMode, setDistributionMode] = useState<'item' | 'category'>('item')
    const [totalIncome, setTotalIncome] = useState(0)
    const [balancePopoverOpen, setBalancePopoverOpen] = useState(false)
    const [localBalanceAdj, setLocalBalanceAdj] = useState('')
    const [balanceSaving, setBalanceSaving] = useState(false)
    const balanceTriggerRef = useRef<HTMLButtonElement>(null)
    const balancePopoverRef = useRef<HTMLDivElement>(null)
    const [balancePopoverPos, setBalancePopoverPos] = useState({ top: 0, left: 0 })

    useEffect(() => {
        if (!balancePopoverOpen) return
        const handler = (e: MouseEvent) => {
            if (
                balanceTriggerRef.current && !balanceTriggerRef.current.contains(e.target as Node) &&
                balancePopoverRef.current && !balancePopoverRef.current.contains(e.target as Node)
            ) setBalancePopoverOpen(false)
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [balancePopoverOpen])

    const { data: balanceData } = useQuery({
        queryKey: ['balance-accumulated'],
        queryFn: async () => {
            const res = await getBalanceAccumulated()
            return res.data
        },
        staleTime: 5 * 60 * 1000,
    })
    const [localSubitems, setLocalSubitems] = useState<Record<string, { name: string; amount: string; note?: string }[]>>(() => {
        try {
            const stored = localStorage.getItem(`savia_plan_subitems_${nextMonthYear()}`)
            return stored ? JSON.parse(stored) : {}
        } catch { return {} }
    })

    const toggleHidden = (key: string) =>
        setHiddenKeys(prev => { const s = new Set(prev); s.has(key) ? s.delete(key) : s.add(key); try { localStorage.setItem(`savia_plan_hidden_budgets_${monthYear}`, JSON.stringify([...s])) } catch {} return s })
    const toggleDebtHidden = (id: string) =>
        setHiddenDebtKeys(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); try { localStorage.setItem(`savia_plan_hidden_debts_${monthYear}`, JSON.stringify([...s])) } catch {} return s })
    const toggleGoalHidden = (id: string) =>
        setHiddenGoalKeys(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); try { localStorage.setItem(`savia_plan_hidden_goals_${monthYear}`, JSON.stringify([...s])) } catch {} return s })
    const deleteGoalFromPlanner = (id: string) =>
        setDeletedGoalKeys(prev => { const s = new Set(prev); s.add(id); try { localStorage.setItem(`savia_plan_deleted_goals_${monthYear}`, JSON.stringify([...s])) } catch {} return s })

    const toggleAllBudgets = () => {
        const anyHidden = budgets.some(b => hiddenKeys.has(getKey(b.type, b.id)))
        const next = anyHidden ? new Set<string>() : new Set(budgets.map(b => getKey(b.type, b.id)))
        setHiddenKeys(next)
        try { localStorage.setItem(`savia_plan_hidden_budgets_${monthYear}`, JSON.stringify([...next])) } catch {}
    }
    const toggleAllDebts = () => {
        const anyHidden = debts.some(d => hiddenDebtKeys.has(d.id))
        const next = anyHidden ? new Set<string>() : new Set(debts.map(d => d.id))
        setHiddenDebtKeys(next)
        try { localStorage.setItem(`savia_plan_hidden_debts_${monthYear}`, JSON.stringify([...next])) } catch {}
    }
    const toggleAllGoals = () => {
        const anyHidden = activeGoals.some(g => hiddenGoalKeys.has(g.id))
        const next = anyHidden ? new Set<string>() : new Set(activeGoals.map(g => g.id))
        setHiddenGoalKeys(next)
        try { localStorage.setItem(`savia_plan_hidden_goals_${monthYear}`, JSON.stringify([...next])) } catch {}
    }

    const toggleExpand = (key: string) =>
        setExpandedKeys(prev => { const s = new Set(prev); s.has(key) ? s.delete(key) : s.add(key); return s })

    const persistSubitems = (next: Record<string, { name: string; amount: string; note?: string }[]>) => {
        setLocalSubitems(next)
        try { localStorage.setItem(`savia_plan_subitems_${monthYear}`, JSON.stringify(next)) } catch { /* noop */ }
    }

    const addSubitem = (key: string) =>
        persistSubitems({ ...localSubitems, [key]: [...(localSubitems[key] ?? []), { name: '', amount: '' }] })

    const updateSubitem = (key: string, idx: number, field: 'name' | 'amount' | 'note', val: string) =>
        persistSubitems({
            ...localSubitems,
            [key]: (localSubitems[key] ?? []).map((s, i) => i === idx ? { ...s, [field]: val } : s),
        })

    const removeSubitem = (key: string, idx: number) =>
        persistSubitems({ ...localSubitems, [key]: (localSubitems[key] ?? []).filter((_, i) => i !== idx) })

    const getKey = (type: string, id: number) => `${type}-${id}`

    const budgets: BudgetRow[] = [
        ...scheduledExpenses.map(se => ({
            id: se.id,
            type: 'scheduled' as const,
            name: se.name,
            categoryName: se.expense_type_name,
            currentAmount: parseFloat(se.amount),
        })),
        ...variableExpenses.map(ve => ({
            id: ve.id,
            type: 'variable' as const,
            name: ve.name,
            categoryName: ve.category_name ?? ve.expense_type_name ?? '',
            currentAmount: parseFloat(ve.unit_value) * (ve.quantity || 1),
        })),
    ]

    const getPlannedAmount = (key: string, currentAmount: number): number => {
        if (localAmounts[key] !== undefined) return parseFloat(localAmounts[key]) || 0
        return planMap.get(key) ?? currentAmount
    }

    const getDisplayValue = (key: string, currentAmount: number): string => {
        if (localAmounts[key] !== undefined) return localAmounts[key]
        const fromPlan = planMap.get(key)
        return fromPlan !== undefined ? String(fromPlan) : String(currentAmount)
    }

    const activeGoals = [
        ...goalColumns.short,
        ...goalColumns.medium,
        ...goalColumns.long,
    ].filter(g => g.isActive && (g.monthlySavings ?? 0) > 0 && !deletedGoalKeys.has(g.id))

    const getDebtPlannedAmount = (debtId: string, baseAmount: number): number => {
        if (debtLocalAmounts[debtId] !== undefined) return parseFloat(debtLocalAmounts[debtId]) || 0
        return debtOverrides.get(debtId) ?? baseAmount
    }

    const getDebtDisplayValue = (debtId: string, baseAmount: number): string => {
        if (debtLocalAmounts[debtId] !== undefined) return debtLocalAmounts[debtId]
        return String(debtOverrides.get(debtId) ?? baseAmount)
    }

    const getGoalPlannedAmount = (goalId: string, base: number): number => {
        if (goalLocalAmounts[goalId] !== undefined) return parseFloat(goalLocalAmounts[goalId]) || 0
        return goalOverrides.get(goalId) ?? base
    }

    const getGoalDisplayValue = (goalId: string, base: number): string => {
        if (goalLocalAmounts[goalId] !== undefined) return goalLocalAmounts[goalId]
        return String(goalOverrides.get(goalId) ?? base)
    }

    const totalDebtPlanned = debts.reduce((s, d) => s + getDebtPlannedAmount(d.id, d.monthly_payment), 0)
    const totalHypotheticalGoals = hypotheticalGoals.reduce((s, g) => s + g.amount, 0)
    const totalGoalsPlanned = activeGoals.reduce((s, g) => s + getGoalPlannedAmount(g.id, g.monthlySavings ?? 0), 0) + totalHypotheticalGoals

    const handleDebtBlur = useCallback(async (debtId: string, baseAmount: number) => {
        const raw = debtLocalAmounts[debtId]
        if (raw === undefined) return
        const amount = parseFloat(raw) || 0
        if (amount === baseAmount && !debtOverrides.has(debtId)) return
        await setDebtOverride(debtId, amount)
        setDebtLocalAmounts(prev => { const n = { ...prev }; delete n[debtId]; return n })
    }, [debtLocalAmounts, debtOverrides, setDebtOverride])

    const handleGoalBlur = useCallback(async (goalId: string, base: number) => {
        const raw = goalLocalAmounts[goalId]
        if (raw === undefined) return
        const amount = parseFloat(raw) || 0
        if (amount === base && !goalOverrides.has(goalId)) return
        await setGoalOverride(goalId, amount)
        setGoalLocalAmounts(prev => { const n = { ...prev }; delete n[goalId]; return n })
    }, [goalLocalAmounts, goalOverrides, setGoalOverride])

    const handleBlur = useCallback(async (type: 'scheduled' | 'variable', id: number, currentAmount: number) => {
        const key = getKey(type, id)
        const raw = localAmounts[key]
        if (raw === undefined) return
        const amount = parseFloat(raw) || 0
        if (amount === currentAmount && !planMap.has(key)) return
        await upsertPlan({
            user_id: userId,
            budget_type: type,
            budget_id: id,
            planned_amount: amount,
            month_year: monthYear,
        })
    }, [localAmounts, planMap, userId, monthYear, upsertPlan])

    const handleApply = async () => {
        const pending = Object.entries(localAmounts)
        await Promise.all(pending.map(([key, raw]) => {
            const [type, idStr] = key.split('-')
            const id = parseInt(idStr)
            const amount = parseFloat(raw) || 0
            return upsertPlan({
                user_id: userId,
                budget_type: type as 'scheduled' | 'variable',
                budget_id: id,
                planned_amount: amount,
                month_year: monthYear,
            })
        }))
        await applyPlan()
        setLocalAmounts({})
        setApplied(true)
    }

    const hasChanges = budgets.some(b => {
        const key = getKey(b.type, b.id)
        const planned = getPlannedAmount(key, b.currentAmount)
        return planned !== b.currentAmount || planMap.has(key)
    })

    const handleBalanceAdjSave = async () => {
        const val = parseFloat(localBalanceAdj)
        if (isNaN(val)) { setBalancePopoverOpen(false); return }
        setBalanceSaving(true)
        try {
            await updateBalanceAdjustment(val)
            dispatch(setBalanceAdjustment(val))
            setBalancePopoverOpen(false)
        } catch { /* restore silently */ } finally {
            setBalanceSaving(false)
        }
    }

    const openBalancePopover = () => {
        if (balanceTriggerRef.current) {
            const rect = balanceTriggerRef.current.getBoundingClientRect()
            const popoverHeight = 170
            const spaceBelow = window.innerHeight - rect.bottom
            const top = spaceBelow >= popoverHeight + 8
                ? rect.bottom + 6
                : rect.top - popoverHeight - 6
            setBalancePopoverPos({ top, left: rect.right })
        }
        setLocalBalanceAdj(String(authUser?.balance_adjustment ?? 0))
        setBalancePopoverOpen(true)
    }

    if (expensesLoading || plansLoading) {
        return (
            <div className="flex justify-center py-16">
                <Loader2 size={24} className="animate-spin text-secondary-400" />
            </div>
        )
    }

    // fixedPlanned = hidden budgets + hidden debts + hidden goals
    const fixedBudgetPlanned = budgets
        .filter(b => hiddenKeys.has(getKey(b.type, b.id)))
        .reduce((s, b) => s + getPlannedAmount(getKey(b.type, b.id), b.currentAmount), 0)
    const fixedDebtPlanned = debts
        .filter(d => hiddenDebtKeys.has(d.id))
        .reduce((s, d) => s + getDebtPlannedAmount(d.id, d.monthly_payment), 0)
    const fixedGoalPlanned = activeGoals
        .filter(g => hiddenGoalKeys.has(g.id))
        .reduce((s, g) => s + getGoalPlannedAmount(g.id, g.monthlySavings ?? 0), 0)
    const fixedPlanned = fixedBudgetPlanned + fixedDebtPlanned + fixedGoalPlanned

    const totalPlanned = budgets.reduce((s, b) => s + getPlannedAmount(getKey(b.type, b.id), b.currentAmount), 0) + totalDebtPlanned + totalGoalsPlanned

    const accumulatedTotal = (balanceData?.balance ?? 0) + (authUser?.balance_adjustment ?? 0)
    const effectiveBase = totalIncome + accumulatedTotal
    const balanceSurplus = effectiveBase - totalPlanned
    const balancePct = effectiveBase > 0 ? Math.min((totalPlanned / effectiveBase) * 100, 100) : 0
    const balanceBarColor = balancePct >= 100 ? 'bg-red-400' : balancePct > 80 ? 'bg-amber-400' : 'bg-primary-500 dark:bg-primary-400'
    const visibleBudgets = budgets.filter(b => !hiddenKeys.has(getKey(b.type, b.id)))
    const visibleDebts = debts.filter(d => !hiddenDebtKeys.has(d.id))
    const visibleGoals = activeGoals.filter(g => !hiddenGoalKeys.has(g.id))

    type ChartItem = { key: string; name: string; amount: number }
    const allChartItems: ChartItem[] = [
        ...visibleBudgets.map(b => ({ key: getKey(b.type, b.id), name: b.name, amount: getPlannedAmount(getKey(b.type, b.id), b.currentAmount) })),
        ...visibleDebts.map(d => ({ key: `debt-${d.id}`, name: d.name, amount: getDebtPlannedAmount(d.id, d.monthly_payment) })),
        ...visibleGoals.map(g => ({ key: `goal-${g.id}`, name: g.title, amount: getGoalPlannedAmount(g.id, g.monthlySavings ?? 0) })),
        ...hypotheticalGoals.map(g => ({ key: g.id, name: g.name || 'Hipotético', amount: g.amount })),
    ]
    const sortedChartItems = [...allChartItems].sort((a, b) => b.amount - a.amount)

    // Agrupación por categoría para IDEA-086
    const categoryChartItems: ChartItem[] = (() => {
        const map = new Map<string, number>()
        for (const b of visibleBudgets) {
            const cat = b.categoryName || 'Sin categoría'
            map.set(cat, (map.get(cat) ?? 0) + getPlannedAmount(getKey(b.type, b.id), b.currentAmount))
        }
        const debtTotal = visibleDebts.reduce((s, d) => s + getDebtPlannedAmount(d.id, d.monthly_payment), 0)
        if (debtTotal > 0) map.set('Deudas', debtTotal)
        const goalTotal = visibleGoals.reduce((s, g) => s + getGoalPlannedAmount(g.id, g.monthlySavings ?? 0), 0) + totalHypotheticalGoals
        if (goalTotal > 0) map.set('Objetivos', goalTotal)
        return [...map.entries()]
            .map(([name, amount]) => ({ key: name, name, amount }))
            .sort((a, b) => b.amount - a.amount)
    })()

    return (
        <>
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-primary-50 dark:bg-primary-900/20">
                        <CalendarClock size={20} className="text-primary-600" />
                    </div>
                    <div>
                        <h3 className="text-base font-semibold text-secondary-900 dark:text-white capitalize">
                            {nextMonthLabel()}
                        </h3>
                        <p className="text-xs text-secondary-500 dark:text-secondary-400">
                            Edita los montos y aplica cuando estés listo
                        </p>
                    </div>
                </div>

                {hasChanges && !applied && (
                    <button
                        onClick={handleApply}
                        disabled={isApplying}
                        className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700 disabled:opacity-50 transition-colors"
                    >
                        {isApplying ? <Loader2 size={14} className="animate-spin" /> : <ArrowRight size={14} />}
                        Aplicar plan
                    </button>
                )}

                {applied && (
                    <span className="flex items-center gap-1.5 text-sm text-primary-600 dark:text-primary-400 font-medium">
                        <Check size={15} /> Plan aplicado
                    </span>
                )}
            </div>

            {applyError && (
                <div className="flex items-center gap-2 p-3 bg-error/10 rounded-xl text-sm text-error">
                    <AlertCircle size={15} />
                    {applyError instanceof Error ? applyError.message : 'Error al aplicar el plan'}
                </div>
            )}

            {/* Grid 2 columnas: Ingresos+Presupuestos | Deudas+Objetivos */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                {/* Columna izquierda: Ingresos + Presupuestos */}
                <div className="space-y-4">
                    <IncomeDistributor monthYear={monthYear} onTotalIncomeChange={setTotalIncome} className="h-72" />

                    <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 overflow-hidden h-72 flex flex-col">
                        <div className="grid grid-cols-[1fr_auto_auto] text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide px-4 py-3 border-b border-secondary-100 dark:border-secondary-700 bg-secondary-50 dark:bg-secondary-700/50 shrink-0">
                            <div className="flex items-center gap-2">
                                <span>Presupuesto</span>
                                {budgets.length > 0 && (
                                    <button type="button" onClick={toggleAllBudgets} className="normal-case tracking-normal font-medium text-secondary-400 dark:text-secondary-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                                        {budgets.some(b => hiddenKeys.has(getKey(b.type, b.id))) ? 'Mostrar todos' : 'Ocultar todos'}
                                    </button>
                                )}
                            </div>
                            <span className="text-right pr-6">Actual</span>
                            <span className="text-right">Próximo mes</span>
                        </div>

                        <div className="divide-y divide-secondary-50 dark:divide-secondary-700/50 flex-1 overflow-y-auto min-h-0">
                            {budgets.map(b => {
                                const key = getKey(b.type, b.id)
                                const isHidden = hiddenKeys.has(key)
                                const isExpanded = expandedKeys.has(key)
                                const planned = getPlannedAmount(key, b.currentAmount)
                                const diff = planned - b.currentAmount
                                const hasPlan = planMap.has(key) || localAmounts[key] !== undefined
                                const subitems = localSubitems[key] ?? []
                                const subitemTotal = subitems.reduce((s, si) => s + (parseFloat(si.amount) || 0), 0)
                                const subitemDiff = planned - subitemTotal

                                return (
                                    <div key={key} className={`transition-colors ${isHidden ? 'opacity-40' : ''}`}>
                                        <div className={`grid grid-cols-[auto_1fr_auto_auto] items-center px-4 py-3 ${!isHidden ? 'hover:bg-secondary-50 dark:hover:bg-secondary-700/30' : ''}`}>
                                            <button
                                                type="button"
                                                onClick={() => toggleHidden(key)}
                                                title={isHidden ? 'Mostrar en planificación' : 'Ocultar (fijo)'}
                                                className="mr-3 text-secondary-300 dark:text-secondary-600 hover:text-secondary-500 dark:hover:text-secondary-400 transition-colors"
                                            >
                                                {isHidden ? <EyeOff size={14} /> : <Eye size={14} />}
                                            </button>
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-secondary-900 dark:text-white truncate">{b.name}</p>
                                                <p className="text-xs text-secondary-400 dark:text-secondary-500">{b.categoryName}</p>
                                                <span className={`inline-block mt-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                                                    b.type === 'scheduled'
                                                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                                                        : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                                                }`}>
                                                    {b.type === 'scheduled' ? 'Programado' : 'Variable'}
                                                </span>
                                            </div>
                                            <div className="px-6 text-right">
                                                <p className="text-sm text-secondary-500 dark:text-secondary-400">
                                                    {formatCurrency(b.currentAmount)}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {!isHidden && (
                                                    <AmountInput
                                                        value={getDisplayValue(key, b.currentAmount)}
                                                        onChange={v => setLocalAmounts(prev => ({ ...prev, [key]: v }))}
                                                        onBlur={() => handleBlur(b.type, b.id, b.currentAmount)}
                                                    />
                                                )}
                                                {!isHidden && hasPlan && diff !== 0 && (
                                                    <div className={`flex items-center gap-0.5 text-xs font-medium ${diff > 0 ? 'text-error' : 'text-primary-600'}`}>
                                                        {diff > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                                                        {formatCurrency(Math.abs(diff))}
                                                    </div>
                                                )}
                                                {!isHidden && (
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleExpand(key)}
                                                        title={isExpanded ? 'Ocultar subitems' : 'Agregar subitems'}
                                                        className="p-1 text-secondary-300 dark:text-secondary-600 hover:text-secondary-500 dark:hover:text-secondary-400 transition-colors"
                                                    >
                                                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        {isExpanded && !isHidden && (
                                            <div className="border-t border-secondary-50 dark:border-secondary-700/50 bg-secondary-50/50 dark:bg-secondary-700/20 px-4 py-3 space-y-2">
                                                {subitems.map((si, idx) => (
                                                    <div key={idx} className="flex items-center gap-2">
                                                        <input
                                                            type="text"
                                                            placeholder="Concepto"
                                                            value={si.name}
                                                            onChange={e => updateSubitem(key, idx, 'name', e.target.value)}
                                                            className="flex-1 px-2 py-1.5 text-xs border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white placeholder-secondary-400 focus:outline-none focus:ring-1 focus:ring-primary-400"
                                                        />
                                                        <input
                                                            type="number"
                                                            placeholder="0"
                                                            min="0"
                                                            value={si.amount}
                                                            onChange={e => updateSubitem(key, idx, 'amount', e.target.value)}
                                                            className="w-28 px-2 py-1.5 text-xs text-right border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-400"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => removeSubitem(key, idx)}
                                                            className="p-1 text-secondary-300 dark:text-secondary-500 hover:text-red-500 transition-colors"
                                                        >
                                                            <X size={13} />
                                                        </button>
                                                    </div>
                                                ))}
                                                <div className="flex items-center justify-between pt-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => addSubitem(key)}
                                                        className="flex items-center gap-1 text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
                                                    >
                                                        <Plus size={12} /> Agregar subítem
                                                    </button>
                                                    {subitems.length > 0 && (
                                                        <span className={`text-xs font-medium ${Math.abs(subitemDiff) < 1 ? 'text-primary-600 dark:text-primary-400' : 'text-amber-600 dark:text-amber-400'}`}>
                                                            {Math.abs(subitemDiff) < 1 ? '✓ Cuadra' : `Faltan ${formatCurrency(subitemDiff)}`}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                        <div className="px-4 py-2.5 border-t border-secondary-100 dark:border-secondary-700 flex items-center justify-between shrink-0">
                            <span className="text-xs text-secondary-500 dark:text-secondary-400">Total presupuestos</span>
                            <span className="text-sm font-semibold text-secondary-700 dark:text-secondary-300">{formatCurrency(budgets.reduce((s, b) => s + getPlannedAmount(getKey(b.type, b.id), b.currentAmount), 0))}</span>
                        </div>
                    </div>
                </div>

                {/* Columna derecha: Deudas + Objetivos */}
                <div className="space-y-4">
                    {/* Deudas */}
                    {debts.length > 0 && (
                        <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 overflow-hidden h-72 flex flex-col">
                            <div className="grid grid-cols-[auto_1fr_auto_auto] text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide px-4 py-3 border-b border-secondary-100 dark:border-secondary-700 bg-secondary-50 dark:bg-secondary-700/50 shrink-0">
                                <span className="mr-3" />
                                <div className="flex items-center gap-2">
                                    <span className="flex items-center gap-1.5"><CreditCard size={13} /> Deudas</span>
                                    <button type="button" onClick={toggleAllDebts} className="normal-case tracking-normal font-medium text-secondary-400 dark:text-secondary-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                                        {debts.some(d => hiddenDebtKeys.has(d.id)) ? 'Mostrar todos' : 'Ocultar todos'}
                                    </button>
                                </div>
                                <span className="text-right pr-6">Cuota base</span>
                                <span className="text-right">Próximo mes</span>
                            </div>
                            <div className="divide-y divide-secondary-50 dark:divide-secondary-700/50 flex-1 overflow-y-auto min-h-0">
                                {debts.map(d => {
                                    const isHidden = hiddenDebtKeys.has(d.id)
                                    const planned = getDebtPlannedAmount(d.id, d.monthly_payment)
                                    const diff = planned - d.monthly_payment
                                    return (
                                        <div key={d.id} className={`grid grid-cols-[auto_1fr_auto_auto] items-center px-4 py-3 transition-colors ${isHidden ? 'opacity-40' : 'hover:bg-secondary-50 dark:hover:bg-secondary-700/30'}`}>
                                            <button
                                                type="button"
                                                onClick={() => toggleDebtHidden(d.id)}
                                                title={isHidden ? 'Mostrar en distribución' : 'Ocultar de distribución'}
                                                className="mr-3 text-secondary-300 dark:text-secondary-600 hover:text-secondary-500 dark:hover:text-secondary-400 transition-colors"
                                            >
                                                {isHidden ? <EyeOff size={14} /> : <Eye size={14} />}
                                            </button>
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-secondary-900 dark:text-white truncate">{d.name}</p>
                                                <p className="text-xs text-secondary-400 dark:text-secondary-500">{d.creditor_name}</p>
                                            </div>
                                            <div className="px-6 text-right">
                                                <p className="text-sm text-secondary-500 dark:text-secondary-400">
                                                    {formatCurrency(d.monthly_payment)}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {!isHidden && (
                                                    <AmountInput
                                                        value={getDebtDisplayValue(d.id, d.monthly_payment)}
                                                        onChange={v => setDebtLocalAmounts(prev => ({ ...prev, [d.id]: v }))}
                                                        onBlur={() => handleDebtBlur(d.id, d.monthly_payment)}
                                                    />
                                                )}
                                                {!isHidden && diff !== 0 && (
                                                    <div className={`flex items-center gap-0.5 text-xs font-medium ${diff > 0 ? 'text-error' : 'text-primary-600'}`}>
                                                        {diff > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                                                        {formatCurrency(Math.abs(diff))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                            <div className="px-4 py-2.5 border-t border-secondary-100 dark:border-secondary-700 flex items-center justify-between shrink-0">
                                <span className="text-xs text-secondary-500 dark:text-secondary-400">Total deudas</span>
                                <span className="text-sm font-semibold text-secondary-700 dark:text-secondary-300">{formatCurrency(totalDebtPlanned)}</span>
                            </div>
                        </div>
                    )}

                    {/* Objetivos */}
                    {(activeGoals.length > 0 || hypotheticalGoals.length > 0) && (
                        <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 overflow-hidden h-72 flex flex-col">
                            <div className="grid grid-cols-[auto_1fr_auto_auto] text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide px-4 py-3 border-b border-secondary-100 dark:border-secondary-700 bg-secondary-50 dark:bg-secondary-700/50 shrink-0">
                                <span className="mr-3" />
                                <div className="flex items-center gap-2">
                                    <span className="flex items-center gap-1.5"><Target size={13} /> Objetivos</span>
                                    {activeGoals.length > 0 && (
                                        <button type="button" onClick={toggleAllGoals} className="normal-case tracking-normal font-medium text-secondary-400 dark:text-secondary-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                                            {activeGoals.some(g => hiddenGoalKeys.has(g.id)) ? 'Mostrar todos' : 'Ocultar todos'}
                                        </button>
                                    )}
                                </div>
                                <span className="text-right pr-6">Aporte base</span>
                                <span className="text-right">Próximo mes</span>
                            </div>
                            <div className="divide-y divide-secondary-50 dark:divide-secondary-700/50 flex-1 overflow-y-auto min-h-0">
                                {activeGoals.map(g => {
                                    const isHidden = hiddenGoalKeys.has(g.id)
                                    const planned = getGoalPlannedAmount(g.id, g.monthlySavings ?? 0)
                                    const diff = planned - (g.monthlySavings ?? 0)
                                    return (
                                        <div key={g.id} className={`grid grid-cols-[auto_1fr_auto_auto] items-center px-4 py-3 transition-colors ${isHidden ? 'opacity-40' : 'hover:bg-secondary-50 dark:hover:bg-secondary-700/30'}`}>
                                            <button
                                                type="button"
                                                onClick={() => toggleGoalHidden(g.id)}
                                                title={isHidden ? 'Mostrar en distribución' : 'Ocultar de distribución'}
                                                className="mr-3 text-secondary-300 dark:text-secondary-600 hover:text-secondary-500 dark:hover:text-secondary-400 transition-colors"
                                            >
                                                {isHidden ? <EyeOff size={14} /> : <Eye size={14} />}
                                            </button>
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-secondary-900 dark:text-white truncate">{g.title}</p>
                                                <span className={`inline-block text-[10px] font-medium px-1.5 py-0.5 rounded-full mt-0.5 ${
                                                    g.term === 'short' ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                                                    : g.term === 'medium' ? 'bg-accent-100 text-accent-700 dark:bg-accent-900/30 dark:text-accent-400'
                                                    : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                                                }`}>
                                                    {g.term === 'short' ? 'Corto' : g.term === 'medium' ? 'Mediano' : 'Largo'}
                                                </span>
                                            </div>
                                            <div className="px-6 text-right">
                                                <p className="text-sm text-secondary-500 dark:text-secondary-400">
                                                    {formatCurrency(g.monthlySavings!)}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {!isHidden && (
                                                    <AmountInput
                                                        value={getGoalDisplayValue(g.id, g.monthlySavings ?? 0)}
                                                        onChange={v => setGoalLocalAmounts(prev => ({ ...prev, [g.id]: v }))}
                                                        onBlur={() => handleGoalBlur(g.id, g.monthlySavings ?? 0)}
                                                    />
                                                )}
                                                {!isHidden && diff !== 0 && (
                                                    <div className={`flex items-center gap-0.5 text-xs font-medium ${diff > 0 ? 'text-error' : 'text-primary-600'}`}>
                                                        {diff > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                                                        {formatCurrency(Math.abs(diff))}
                                                    </div>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => deleteGoalFromPlanner(g.id)}
                                                    title="Quitar del planificador este mes"
                                                    className="p-1 text-secondary-300 dark:text-secondary-600 hover:text-red-400 dark:hover:text-red-500 transition-colors"
                                                >
                                                    <X size={13} />
                                                </button>
                                            </div>
                                        </div>
                                    )
                                })}
                                {hypotheticalGoals.map(g => (
                                    <div key={g.id} className="grid grid-cols-[auto_1fr_auto_auto] items-center px-4 py-3 transition-colors hover:bg-secondary-50 dark:hover:bg-secondary-700/30">
                                        <span className="mr-3 w-[14px]" />
                                        <div className="min-w-0 flex items-center gap-2">
                                            <input
                                                type="text"
                                                placeholder="Nombre del objetivo"
                                                value={g.name}
                                                onChange={e => setHypotheticalGoals(prev => prev.map(h => h.id === g.id ? { ...h, name: e.target.value } : h))}
                                                className="flex-1 min-w-0 px-2 py-1 text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white placeholder-secondary-400 focus:outline-none focus:ring-1 focus:ring-primary-400"
                                            />
                                            <span className="inline-block text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 shrink-0">
                                                Hipotético
                                            </span>
                                        </div>
                                        <div className="px-6 text-right">
                                            <span className="text-xs text-secondary-400">—</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="number"
                                                min="0"
                                                step="1000"
                                                value={g.amount || ''}
                                                placeholder="0"
                                                onChange={e => setHypotheticalGoals(prev => prev.map(h => h.id === g.id ? { ...h, amount: parseFloat(e.target.value) || 0 } : h))}
                                                className="w-32 px-2 py-1.5 text-sm text-right border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setHypotheticalGoals(prev => prev.filter(h => h.id !== g.id))}
                                                className="p-1 text-secondary-300 dark:text-secondary-500 hover:text-red-500 transition-colors"
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="px-4 py-2.5 border-t border-secondary-100 dark:border-secondary-700 flex items-center justify-between shrink-0">
                                <div className="flex items-center gap-3">
                                    <span className="text-xs text-secondary-500 dark:text-secondary-400">Total objetivos</span>
                                    <button
                                        type="button"
                                        onClick={() => setHypotheticalGoals(prev => [...prev, { id: `hyp-${Date.now()}`, name: '', amount: 0 }])}
                                        className="flex items-center gap-1 text-xs font-medium text-secondary-400 dark:text-secondary-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                                    >
                                        <Plus size={11} /> Hipotético
                                    </button>
                                </div>
                                <span className="text-sm font-semibold text-violet-600 dark:text-violet-400">{formatCurrency(totalGoalsPlanned)}</span>
                            </div>
                        </div>
                    )}

                </div>
            </div>

            {/* Distribución del plan — full width, barras verticales */}
            {allChartItems.length > 0 && totalPlanned > fixedPlanned && (() => {
                const chartItems = distributionMode === 'item' ? sortedChartItems : categoryChartItems
                const maxAmount = Math.max(...chartItems.map(i => i.amount), 1)
                const CHART_H = 160
                return (
                    <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 overflow-hidden">
                        {/* Header con balance */}
                        <div className="px-4 py-3 border-b border-secondary-100 dark:border-secondary-700 bg-secondary-50 dark:bg-secondary-700/50">
                            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 mb-2">
                                <h4 className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">
                                    Distribución del plan
                                </h4>
                                {effectiveBase > 0 && (
                                    <div className="flex items-center gap-3 text-xs">
                                        <span className="text-secondary-500 dark:text-secondary-400">
                                            {accumulatedTotal !== 0 ? 'Disponible' : 'Ingreso'}{' '}
                                            <span className="font-semibold text-secondary-700 dark:text-secondary-300">{formatCurrency(effectiveBase)}</span>
                                        </span>
                                        <span className="text-secondary-300 dark:text-secondary-600">→</span>
                                        <span className="text-secondary-500 dark:text-secondary-400">
                                            Planificado <span className="font-semibold text-secondary-700 dark:text-secondary-300">{formatCurrency(totalPlanned)}</span>
                                        </span>
                                        <span className={`flex items-center gap-0.5 font-semibold ${balanceSurplus >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-500'}`}>
                                            {balanceSurplus >= 0 ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
                                            {formatCurrency(Math.abs(balanceSurplus))}
                                        </span>
                                    </div>
                                )}
                            </div>
                            {effectiveBase > 0 && (
                                <div className="w-full bg-secondary-200 dark:bg-secondary-600 rounded-full h-1.5 overflow-hidden">
                                    <div className={`h-full rounded-full transition-all duration-300 ${balanceBarColor}`} style={{ width: `${balancePct}%` }} />
                                </div>
                            )}
                        </div>

                        {/* Toggle + chart */}
                        <div className="p-4 space-y-3">
                            <div className="flex items-center gap-1 p-0.5 bg-secondary-100 dark:bg-secondary-700 rounded-lg w-fit">
                                <button
                                    type="button"
                                    onClick={() => setDistributionMode('item')}
                                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                                        distributionMode === 'item'
                                            ? 'bg-white dark:bg-secondary-600 text-secondary-900 dark:text-white shadow-sm'
                                            : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-300'
                                    }`}
                                >
                                    Por ítem
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setDistributionMode('category')}
                                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                                        distributionMode === 'category'
                                            ? 'bg-white dark:bg-secondary-600 text-secondary-900 dark:text-white shadow-sm'
                                            : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-300'
                                    }`}
                                >
                                    Por categoría
                                </button>
                            </div>

                            {distributionMode === 'item' ? (
                                <div className="overflow-x-auto">
                                    <div className="flex items-end gap-2 pb-1 min-w-fit" style={{ height: `${CHART_H + 20}px` }}>
                                        {chartItems.map(item => {
                                            const pct = (item.amount / maxAmount) * 100
                                            const barH = Math.max(4, (pct / 100) * CHART_H)
                                            return (
                                                <div key={item.key} title={`${item.name}: ${formatCurrency(item.amount)}`} className="flex flex-col items-center gap-1 w-10 flex-shrink-0 h-full justify-end">
                                                    <span className="text-[10px] text-secondary-400 dark:text-secondary-500 leading-none">{Math.round(pct)}%</span>
                                                    <div
                                                        className="w-full bg-primary-500 dark:bg-primary-400 rounded-t-sm transition-all duration-300"
                                                        style={{ height: `${barH}px` }}
                                                    />
                                                </div>
                                            )
                                        })}
                                    </div>
                                    <div className="flex gap-2 min-w-fit pt-1 border-t border-secondary-100 dark:border-secondary-700">
                                        {chartItems.map(item => (
                                            <span key={item.key} className="w-10 flex-shrink-0 text-[10px] text-secondary-500 dark:text-secondary-400 text-center truncate" title={item.name}>
                                                {item.name}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ) : (() => {
                                const PIE_COLORS = ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899','#14b8a6','#f97316','#84cc16']
                                const total = categoryChartItems.reduce((s, i) => s + i.amount, 0)
                                if (total === 0) return null
                                const CX = 70, CY = 70, R = 60
                                const polar = (deg: number) => ({
                                    x: CX + R * Math.cos((deg - 90) * Math.PI / 180),
                                    y: CY + R * Math.sin((deg - 90) * Math.PI / 180),
                                })
                                let startDeg = 0
                                const slices = categoryChartItems.map((item, i) => {
                                    const sweep = (item.amount / total) * 360
                                    const endDeg = startDeg + sweep
                                    const s = polar(startDeg), e = polar(endDeg)
                                    const large = sweep > 180 ? 1 : 0
                                    const path = `M ${CX} ${CY} L ${s.x} ${s.y} A ${R} ${R} 0 ${large} 1 ${e.x} ${e.y} Z`
                                    const result = { path, color: PIE_COLORS[i % PIE_COLORS.length], item, pctIncome: effectiveBase > 0 ? (item.amount / effectiveBase * 100) : (item.amount / total * 100) }
                                    startDeg = endDeg
                                    return result
                                })
                                return (
                                    <>
                                        <div className="flex items-start gap-4">
                                            <svg width="140" height="140" viewBox="0 0 140 140" className="shrink-0">
                                                {slices.map((s, i) => (
                                                    <path key={i} d={s.path} fill={s.color} opacity={0.85} />
                                                ))}
                                            </svg>
                                            <div className="flex-1 space-y-1.5 min-w-0 py-1">
                                                {slices.map((s, i) => (
                                                    <div key={i} className="flex items-center justify-between gap-2 min-w-0">
                                                        <div className="flex items-center gap-1.5 min-w-0">
                                                            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s.color }} />
                                                            <span className="text-xs text-secondary-700 dark:text-secondary-300 truncate">{s.item.name}</span>
                                                        </div>
                                                        <div className="text-right shrink-0">
                                                            <span className="text-xs font-semibold text-secondary-700 dark:text-secondary-200">{s.pctIncome.toFixed(1)}%</span>
                                                            <span className="text-[10px] text-secondary-400 dark:text-secondary-500 ml-1">{totalIncome > 0 ? 'del ingreso' : ''}</span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="mt-3 pt-3 border-t border-secondary-100 dark:border-secondary-700">
                                            <p className="text-[10px] font-semibold text-secondary-400 dark:text-secondary-500 uppercase tracking-wide mb-2">Distribución sugerida</p>
                                            <div className="space-y-1.5">
                                                {[
                                                    { label: 'Necesidades básicas', pct: 50, color: '#6366f1' },
                                                    { label: 'Discrecional', pct: 20, color: '#8b5cf6' },
                                                    { label: 'Deudas', pct: 10, color: '#f59e0b' },
                                                    { label: 'Ahorro / inversión', pct: 20, color: '#10b981' },
                                                ].map(item => (
                                                    <div key={item.label} className="flex items-center gap-2">
                                                        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: item.color }} />
                                                        <span className="text-xs text-secondary-500 dark:text-secondary-400 flex-1 truncate">{item.label}</span>
                                                        <span className="text-xs font-semibold text-secondary-600 dark:text-secondary-300">{item.pct}%</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                )
                            })()}
                        </div>
                    </div>
                )
            })()}

            {balanceData !== undefined && (() => {
                const adj = authUser?.balance_adjustment ?? 0
                const total = (balanceData.balance ?? 0) + adj
                return (
                    <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 overflow-hidden">
                        <div className="px-4 py-3 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-xl bg-secondary-50 dark:bg-secondary-700">
                                    <Wallet size={16} className="text-secondary-500 dark:text-secondary-400" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-secondary-900 dark:text-white">Saldo acumulado</p>
                                    <p className="text-xs text-secondary-400 dark:text-secondary-500">
                                        Calculado: {formatCurrency(balanceData.balance)}
                                        {adj !== 0 && <span className="ml-1">| Ajuste: {formatCurrency(adj)}</span>}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={`text-base font-bold ${total >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
                                    {formatCurrency(total)}
                                </span>
                                <button
                                    ref={balanceTriggerRef}
                                    type="button"
                                    title="Ajuste manual"
                                    onClick={openBalancePopover}
                                    className="p-1.5 rounded-lg text-secondary-400 dark:text-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
                                >
                                    <SlidersHorizontal size={14} />
                                </button>
                            </div>
                        </div>
                    </div>
                )
            })()}

            <IdeasPlannerSection />

            {budgets.length === 0 && (
                <div className="text-center py-12 text-secondary-400">
                    <CalendarClock size={36} className="mx-auto mb-3" />
                    <p className="text-sm">No hay presupuestos activos para planificar</p>
                </div>
            )}
        </div>

        {balancePopoverOpen && createPortal(
            <div
                ref={balancePopoverRef}
                style={{ position: 'fixed', top: balancePopoverPos.top, left: balancePopoverPos.left, transform: 'translateX(-100%)', zIndex: 9999 }}
                className="w-72 bg-white dark:bg-secondary-800 rounded-2xl shadow-xl border border-secondary-200 dark:border-secondary-700 p-4 space-y-3"
            >
                <div>
                    <p className="text-sm font-semibold text-secondary-900 dark:text-white">Ajuste manual</p>
                    <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">Corrige diferencias no registradas entre el saldo calculado y tu saldo real</p>
                </div>
                <div className="flex items-center gap-2 bg-secondary-50 dark:bg-secondary-700 rounded-xl px-3 py-2">
                    <span className="text-sm text-secondary-400 dark:text-secondary-500">$</span>
                    <input
                        type="number"
                        autoFocus
                        value={localBalanceAdj}
                        onChange={e => setLocalBalanceAdj(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') handleBalanceAdjSave(); if (e.key === 'Escape') setBalancePopoverOpen(false) }}
                        className="flex-1 bg-transparent text-sm text-secondary-900 dark:text-white focus:outline-none"
                        disabled={balanceSaving}
                        placeholder="0"
                    />
                </div>
                <div className="flex items-center gap-2 pt-1">
                    <button
                        type="button"
                        onClick={() => setBalancePopoverOpen(false)}
                        className="flex-1 py-1.5 text-sm text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200 rounded-xl border border-secondary-200 dark:border-secondary-600 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={handleBalanceAdjSave}
                        disabled={balanceSaving}
                        className="flex-1 py-1.5 text-sm font-semibold bg-primary-500 hover:bg-primary-600 text-white rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-1"
                    >
                        {balanceSaving ? <Loader2 size={13} className="animate-spin" /> : null}
                        Guardar
                    </button>
                </div>
            </div>,
            document.body
        )}
        </>
    )
}

export default PlanningView
