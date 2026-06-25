import { TrendingUp, TrendingDown, ArrowLeftRight } from 'lucide-react'
import { copFormatter } from '../../../utils/format'

interface TransactionsSummaryProps {
    income: number
    expenses: number
}

const SummaryCard = ({
    label,
    amount,
    icon: Icon,
    colorClass,
    amountClass,
}: {
    label: string
    amount: number
    icon: React.ElementType
    colorClass: string
    amountClass: string
}) => (
    <div className="bg-white rounded-xl border border-secondary-200 shadow-sm p-5 flex items-center gap-4">
        <div className={`p-3 rounded-xl ${colorClass}`}>
            <Icon size={20} />
        </div>
        <div>
            <p className="text-xs font-medium text-secondary-500 uppercase tracking-wide">{label}</p>
            <p className={`text-xl font-bold mt-0.5 ${amountClass}`}>{copFormatter.format(amount)}</p>
        </div>
    </div>
)

const TransactionsSummary = ({ income, expenses }: TransactionsSummaryProps) => {
    const netFlow = income - expenses
    const isPositive = netFlow >= 0

    return (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <SummaryCard
                label="Ingresos"
                amount={income}
                icon={TrendingUp}
                colorClass="bg-emerald-50 text-emerald-600"
                amountClass="text-emerald-600"
            />
            <SummaryCard
                label="Gastos"
                amount={expenses}
                icon={TrendingDown}
                colorClass="bg-red-50 text-red-500"
                amountClass="text-red-500"
            />
            <SummaryCard
                label="Flujo neto"
                amount={Math.abs(netFlow)}
                icon={ArrowLeftRight}
                colorClass={isPositive ? 'bg-primary-50 text-primary-600' : 'bg-orange-50 text-orange-500'}
                amountClass={isPositive ? 'text-primary-600' : 'text-orange-500'}
            />
        </div>
    )
}

export default TransactionsSummary
