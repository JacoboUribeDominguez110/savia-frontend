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
    positive: {
        bg: 'bg-emerald-50 dark:bg-emerald-950/25',
        border: 'border-emerald-100 dark:border-emerald-900/50',
        iconBg: 'bg-emerald-100 dark:bg-emerald-900/40',
        iconColor: 'text-emerald-500 dark:text-emerald-400',
        tagCls: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-300',
    },
}

const InsightCard = ({ type, icon: Icon, tag, title, detail, value, onClick }: InsightCardProps) => {
    const s = STYLES[type]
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
                    {tag}
                </span>
            </div>
            <div className="mt-3">
                <p className="text-sm font-bold text-secondary-900 dark:text-white leading-tight">{title}</p>
                <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5 leading-snug">{detail}</p>
                {value && (
                    <span className={`inline-block mt-2 text-xs font-semibold px-2 py-0.5 rounded-full ${s.tagCls}`}>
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
