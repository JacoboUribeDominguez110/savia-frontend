import { AlertTriangle, TrendingDown, Lightbulb } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { Debt } from '../types/debts.types'
import { formatCOP } from '../helpers/debts.helpers'

interface InsightCardProps {
    type: 'warning' | 'caution' | 'positive'
    icon: LucideIcon
    tag: string
    title: string
    detail: string
    value?: string
    onClick?: () => void
}

const STYLES = {
    warning: { gradient: 'from-rose-500 to-red-600', glow: 'shadow-rose-200' },
    caution: { gradient: 'from-amber-400 to-orange-500', glow: 'shadow-amber-200' },
    positive: { gradient: 'from-emerald-400 to-green-600', glow: 'shadow-emerald-200' },
}

const InsightCard = ({ type, icon: Icon, tag, title, detail, value, onClick }: InsightCardProps) => {
    const s = STYLES[type]
    return (
        <div
            onClick={onClick}
            className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${s.gradient} shadow-lg ${s.glow} p-4 flex flex-col justify-between min-h-[140px] ${onClick ? 'cursor-pointer hover:opacity-90 transition-opacity' : ''}`}
        >
            <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/10" />
            <div className="absolute -bottom-8 -right-2 w-32 h-32 rounded-full bg-white/5" />
            <div className="relative flex items-start justify-between">
                <div className="p-2 rounded-xl bg-white/20">
                    <Icon size={16} className="text-white" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/80 bg-white/20 px-2 py-0.5 rounded-full">
                    {tag}
                </span>
            </div>
            <div className="relative mt-3">
                <p className="text-sm font-bold text-white leading-tight">{title}</p>
                <p className="text-xs text-white/70 mt-0.5 leading-snug">{detail}</p>
                {value && (
                    <span className="inline-block mt-2 text-xs font-semibold text-white bg-white/20 px-2 py-0.5 rounded-full">
                        {value}
                    </span>
                )}
            </div>
        </div>
    )
}

interface DebtInsightsProps {
    debts: Debt[]
    monthlyPaymentTotal: number
}

const DebtInsights = ({ debts, monthlyPaymentTotal }: DebtInsightsProps) => {
    const navigate = useNavigate()
    const highestInterest = debts.length > 0
        ? debts.reduce((max, d) => d.interest_rate > max.interest_rate ? d : max, debts[0])
        : null

    const nearestPayoff = debts.length > 0
        ? debts.reduce((min, d) => {
            const months = d.current_value / d.monthly_payment
            const minMonths = min.current_value / min.monthly_payment
            return months < minMonths ? d : min
        }, debts[0])
        : null

    const monthsToPayoff = nearestPayoff
        ? Math.ceil(nearestPayoff.current_value / nearestPayoff.monthly_payment)
        : 0

    return (
        <div className="space-y-3">
            <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">Insights de deuda</p>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                <InsightCard
                    type="warning"
                    icon={AlertTriangle}
                    tag="Tasa más alta"
                    title={highestInterest ? highestInterest.name : 'Sin deudas'}
                    detail={highestInterest
                        ? `${highestInterest.creditor_name} cobra el ${highestInterest.interest_rate}% EA. Considera refinanciar.`
                        : 'No tienes deudas activas.'}
                    value={highestInterest ? `${highestInterest.interest_rate}% EA` : undefined}
                    onClick={() => navigate('/projections')}
                />
                <InsightCard
                    type="caution"
                    icon={TrendingDown}
                    tag="Carga mensual"
                    title={`${formatCOP(monthlyPaymentTotal)} en cuotas`}
                    detail="Tu compromiso mensual en deudas. Mantenerlo bajo el 30% del ingreso es saludable."
                    onClick={() => navigate('/expenses')}
                />
                <InsightCard
                    type="positive"
                    icon={Lightbulb}
                    tag="Más cerca al pago"
                    title={nearestPayoff ? nearestPayoff.name : 'Sin deudas'}
                    detail={nearestPayoff
                        ? `A ritmo actual puedes liquidarla en aproximadamente ${monthsToPayoff} mes${monthsToPayoff !== 1 ? 'es' : ''}.`
                        : 'No tienes deudas activas.'}
                    value={nearestPayoff ? `~${monthsToPayoff} meses` : undefined}
                    onClick={() => navigate('/projections')}
                />
            </div>
        </div>
    )
}

export default DebtInsights
