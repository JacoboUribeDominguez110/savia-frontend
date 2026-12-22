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


const TYPE_STYLES: Record<InsightType, { bg: string; border: string; iconBg: string; iconColor: string; tagCls: string }> = {
    warning: {
        bg: 'bg-rose-50 dark:bg-rose-950/25',
        border: 'border-rose-100 dark:border-rose-900/50',
        iconBg: 'bg-rose-100 dark:bg-rose-900/40',
        iconColor: 'text-rose-500 dark:text-rose-400',
        tagCls: 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-300',
    },
    caution: {
        bg: 'bg-amber-50 dark:bg-amber-950/25',
        border: 'border-amber-100 dark:border-amber-900/50',
        iconBg: 'bg-amber-100 dark:bg-amber-900/40',
        iconColor: 'text-amber-500 dark:text-amber-400',
        tagCls: 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-300',
    },
    info: {
        bg: 'bg-blue-50 dark:bg-blue-950/25',
        border: 'border-blue-100 dark:border-blue-900/50',
        iconBg: 'bg-blue-100 dark:bg-blue-900/40',
        iconColor: 'text-blue-500 dark:text-blue-400',
        tagCls: 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300',
    },
    positive: {
        bg: 'bg-emerald-50 dark:bg-emerald-950/25',
        border: 'border-emerald-100 dark:border-emerald-900/50',
        iconBg: 'bg-emerald-100 dark:bg-emerald-900/40',
        iconColor: 'text-emerald-500 dark:text-emerald-400',
        tagCls: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-300',
    },
}

const InsightCard = ({ insight, onClick }: { insight: Insight; onClick?: () => void }) => {
    const s = TYPE_STYLES[insight.type]
    const Icon = insight.icon

    return (
        <div
            onClick={onClick}
            className={`rounded-2xl ${s.bg} border ${s.border} p-4 flex flex-col justify-between min-h-[130px] ${onClick ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
        >
            <div className="flex items-start justify-between">
                <div className={`p-2 rounded-xl ${s.iconBg}`}>
                    <Icon size={15} className={s.iconColor} />
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${s.tagCls}`}>
                    {insight.tag}
                </span>
            </div>

            <div className="mt-3">
                <p className="text-sm font-bold text-secondary-900 dark:text-white leading-tight">{insight.title}</p>
                <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5 leading-snug">{insight.detail}</p>
                {insight.value && (
                    <span className={`inline-block mt-2 text-xs font-semibold px-2 py-0.5 rounded-full ${s.tagCls}`}>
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
