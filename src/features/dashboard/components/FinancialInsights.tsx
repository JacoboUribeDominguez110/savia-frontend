import type { ReactNode } from 'react'
import { TrendingUp, AlertTriangle, ShieldAlert } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import type { UnnecessaryInsightData, HighestSpendingInsightData, BudgetAtRiskInsightData } from '../types/dashboard.types'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'

type TFn = (key: string, opts?: Record<string, unknown>) => string

type InsightType = 'warning' | 'caution' | 'info' | 'positive'

interface Insight {
    id: string
    type: InsightType
    icon: LucideIcon
    tag: string
    title: string
    detail: ReactNode
    value?: string
}


const TYPE_STYLES: Record<InsightType, { gradient: string; glow: string }> = {
    warning: {
        gradient: 'from-rose-500 to-red-600',
        glow: 'shadow-rose-200',
    },
    caution: {
        gradient: 'from-amber-400 to-orange-500',
        glow: 'shadow-amber-200',
    },
    info: {
        gradient: 'from-blue-500 to-indigo-600',
        glow: 'shadow-blue-200',
    },
    positive: {
        gradient: 'from-emerald-400 to-green-600',
        glow: 'shadow-emerald-200',
    },
}

const InsightCard = ({ insight, onClick }: { insight: Insight; onClick?: () => void }) => {
    const s = TYPE_STYLES[insight.type]
    const Icon = insight.icon

    return (
        <div
            onClick={onClick}
            className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${s.gradient} shadow-lg ${s.glow} p-4 flex flex-col justify-between min-h-[140px] ${onClick ? 'cursor-pointer hover:opacity-90 transition-opacity' : ''}`}
        >
            {/* Background decoration */}
            <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/10" />
            <div className="absolute -bottom-8 -right-2 w-32 h-32 rounded-full bg-white/5" />

            {/* Top row */}
            <div className="relative flex items-start justify-between">
                <div className="p-2 rounded-xl bg-white/20">
                    <Icon size={16} className="text-white" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/80 bg-white/20 px-2 py-0.5 rounded-full">
                    {insight.tag}
                </span>
            </div>

            {/* Content */}
            <div className="relative mt-3">
                <p className="text-sm font-bold text-white leading-tight">{insight.title}</p>
                <p className="text-xs text-white/70 mt-0.5 leading-snug">{insight.detail}</p>
                {insight.value && (
                    <span className="inline-block mt-2 text-xs font-semibold text-white bg-white/20 px-2 py-0.5 rounded-full">
                        {insight.value}
                    </span>
                )}
            </div>
        </div>
    )
}

const buildUnnecessaryInsight = (data: UnnecessaryInsightData, fmt: (n: number) => string, tFn: TFn): Insight => ({
    id: 'unnecessary',
    type: 'warning',
    icon: AlertTriangle,
    tag: tFn('dashboard.unnecessaryExpense'),
    title: data.title,
    detail: data.found
        ? <><b>{data.expenseName}</b> es un gasto recurrente cada {data.frequencyDays} días. Representa el {data.percentageOfIncome}% de tus ingresos.</>
        : tFn('dashboard.noUnnecessaryExpenses'),
    value: data.found && data.totalSpent > 0
        ? `${fmt(data.totalSpent)} ${tFn('dashboard.avoidable')}`
        : undefined,
})

const buildHighestSpendingInsight = (data: HighestSpendingInsightData, fmt: (n: number) => string, tFn: TFn): Insight => ({
    id: 'increase',
    type: 'caution',
    icon: TrendingUp,
    tag: tFn('dashboard.increase'),
    title: data.title,
    detail: data.found
        ? <><b>{data.budgetName}</b> subió un {data.percentageAboveAverage}% sobre el promedio.</>
        : tFn('dashboard.noIncreases'),
    value: data.found && data.differenceVsPrevious > 0
        ? `+${fmt(data.differenceVsPrevious)} ${tFn('dashboard.vsLastMonth')}`
        : undefined,
})

const FALLBACK_UNNECESSARY: Insight = {
    id: 'unnecessary',
    type: 'warning',
    icon: AlertTriangle,
    tag: 'Gasto innecesario',
    title: 'Spotify duplicado',
    detail: 'Tienes 2 cobros del mismo servicio este mes',
    value: '+$15,900 evitables',
}

const buildBudgetAtRiskInsight = (data: BudgetAtRiskInsightData, fmt: (n: number) => string, tFn: TFn): Insight => ({
    id: 'budget_risk',
    type: 'caution',
    icon: ShieldAlert,
    tag: tFn('dashboard.atRisk'),
    title: data.title,
    detail: data.found
        ? data.isOverspent
            ? <><b>{data.name}</b> superó el presupuesto. Gastaste {fmt(data.spent)} de {fmt(data.budget)}.</>
            : <><b>{data.name}</b> está al {data.percentageUsed}% del presupuesto. Solo quedan {fmt(data.remaining)}.</>
        : tFn('dashboard.noBudgetAtRisk'),
    value: data.found
        ? data.isOverspent
            ? `-${fmt(Math.abs(data.remaining))} sobre el límite`
            : `${fmt(data.remaining)} restantes`
        : undefined,
})

const FALLBACK_HIGHEST_SPENDING: Insight = {
    id: 'increase',
    type: 'caution',
    icon: TrendingUp,
    tag: 'Incremento',
    title: 'Alimentación +23%',
    detail: '$180,000 más que el mes anterior',
}

const FALLBACK_BUDGET_AT_RISK: Insight = {
    id: 'budget_risk',
    type: 'caution',
    icon: ShieldAlert,
    tag: 'En riesgo',
    title: 'Transporte al 87%',
    detail: 'Solo quedan $45,000 del presupuesto',
}

interface FinancialInsightsProps {
    unnecessaryInsight: UnnecessaryInsightData | null
    highestSpendingInsight: HighestSpendingInsightData | null
    budgetAtRiskInsight: BudgetAtRiskInsightData | null
}

const FinancialInsights = ({ unnecessaryInsight, highestSpendingInsight, budgetAtRiskInsight }: FinancialInsightsProps) => {
    const { t } = useTranslation()
    const { formatCurrency } = useUserPreferences()
    const navigate = useNavigate()

    const unnecessaryCard = unnecessaryInsight
        ? buildUnnecessaryInsight(unnecessaryInsight, formatCurrency, t as unknown as TFn)
        : FALLBACK_UNNECESSARY

    const highestSpendingCard = highestSpendingInsight
        ? buildHighestSpendingInsight(highestSpendingInsight, formatCurrency, t as unknown as TFn)
        : FALLBACK_HIGHEST_SPENDING

    const budgetAtRiskCard = budgetAtRiskInsight
        ? buildBudgetAtRiskInsight(budgetAtRiskInsight, formatCurrency, t as unknown as TFn)
        : FALLBACK_BUDGET_AT_RISK

    return (
        <div className="space-y-3">
            <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">{t('dashboard.insights')}</p>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                <InsightCard insight={unnecessaryCard} onClick={() => navigate('/transactions')} />
                <InsightCard insight={highestSpendingCard} onClick={() => navigate('/transactions')} />
                <InsightCard insight={budgetAtRiskCard} onClick={() => navigate('/transactions')} />
            </div>
        </div>
    )
}

export default FinancialInsights
