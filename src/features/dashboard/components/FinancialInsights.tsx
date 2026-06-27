import { TrendingUp, AlertTriangle, Target, Lightbulb, CreditCard, ShieldAlert } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { UnnecessaryInsightData } from '../types/dashboard.types'

type InsightType = 'warning' | 'caution' | 'info' | 'positive'

interface Insight {
    id: string
    type: InsightType
    icon: LucideIcon
    tag: string
    title: string
    detail: string
    value?: string
}

const HARDCODED_INSIGHTS: Insight[] = [
    {
        id: 'increase',
        type: 'caution',
        icon: TrendingUp,
        tag: 'Incremento',
        title: 'Alimentación +23%',
        detail: '$180,000 más que el mes anterior',
    },
    {
        id: 'budget_risk',
        type: 'caution',
        icon: ShieldAlert,
        tag: 'En riesgo',
        title: 'Transporte al 87%',
        detail: 'Solo quedan $45,000 del presupuesto',
    },
    {
        id: 'savings',
        type: 'positive',
        icon: Lightbulb,
        tag: 'Oportunidad',
        title: 'Reduce entretenimiento',
        detail: 'Es tu mayor gasto variable este mes',
        value: 'Hasta $120,000/mes',
    },
    {
        id: 'subscriptions',
        type: 'info',
        icon: CreditCard,
        tag: 'Suscripciones',
        title: '4 activas este mes',
        detail: 'Netflix, Spotify, iCloud, YouTube Premium',
        value: '$89,000/mes',
    },
    {
        id: 'goal',
        type: 'positive',
        icon: Target,
        tag: 'Objetivo',
        title: 'Ahorro de $500,000',
        detail: 'En 3 quincenas al ritmo de ahorro actual',
    },
]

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

const InsightCard = ({ insight }: { insight: Insight }) => {
    const s = TYPE_STYLES[insight.type]
    const Icon = insight.icon

    return (
        <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${s.gradient} shadow-lg ${s.glow} p-4 flex flex-col justify-between min-h-[140px]`}>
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

const buildUnnecessaryInsight = (data: UnnecessaryInsightData): Insight => ({
    id: 'unnecessary',
    type: 'warning',
    icon: AlertTriangle,
    tag: 'Gasto innecesario',
    title: data.title,
    detail: data.description,
    value: data.totalSpent > 0
        ? `$${data.totalSpent.toLocaleString('es-CO')} evitables`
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

interface FinancialInsightsProps {
    unnecessaryInsight: UnnecessaryInsightData | null
}

const FinancialInsights = ({ unnecessaryInsight }: FinancialInsightsProps) => {
    const firstInsight =
        unnecessaryInsight?.found
            ? buildUnnecessaryInsight(unnecessaryInsight)
            : FALLBACK_UNNECESSARY

    const insights = [firstInsight, ...HARDCODED_INSIGHTS]

    return (
        <div className="space-y-3">
            <p className="text-xs font-semibold text-secondary-500 uppercase tracking-wide">Insights</p>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                {insights.map(insight => (
                    <InsightCard key={insight.id} insight={insight} />
                ))}
            </div>
        </div>
    )
}

export default FinancialInsights
