import { TrendingUp, TrendingDown, Wallet, Target } from 'lucide-react'
import { copFormatter } from '../../../utils/format'

type StatColor = 'primary' | 'accent' | 'info' | 'warning'

const PALETTE: Record<StatColor, { bg: string; icon: string; val: string }> = {
  primary: { bg: 'bg-primary-50', icon: 'bg-primary-100 text-primary-600', val: 'text-primary-700' },
  accent:  { bg: 'bg-accent-50',  icon: 'bg-accent-100 text-accent-600',   val: 'text-accent-700'  },
  info:    { bg: 'bg-blue-50',    icon: 'bg-blue-100 text-blue-600',        val: 'text-blue-700'    },
  warning: { bg: 'bg-amber-50',   icon: 'bg-amber-100 text-amber-600',      val: 'text-amber-700'   },
}

const StatCard = ({
  icon: Icon, label, value, sub, color = 'primary',
}: {
  icon: React.ElementType; label: string; value: string; sub?: string; color?: StatColor
}) => {
  const p = PALETTE[color]
  return (
    <div className={`${p.bg} rounded-xl p-4 flex items-start gap-3`}>
      <div className={`p-2 rounded-lg shrink-0 ${p.icon}`}>
        <Icon size={16} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-secondary-500 mb-0.5">{label}</p>
        <p className={`text-lg font-bold leading-tight ${p.val}`}>{value}</p>
        {sub && <p className="text-xs text-secondary-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

interface StatsSummaryProps {
  baseIncome: number
  baseExpenses: number
  baseFree: number
  savingsRate: number
}

const savingsColor = (rate: number): StatColor =>
  rate >= 20 ? 'primary' : rate >= 10 ? 'info' : 'warning'

const StatsSummary = ({ baseIncome, baseExpenses, baseFree, savingsRate }: StatsSummaryProps) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
    <StatCard
      icon={TrendingUp}
      label="Ingreso mensual"
      value={copFormatter.format(baseIncome)}
      color="primary"
    />
    <StatCard
      icon={TrendingDown}
      label="Gastos totales"
      value={copFormatter.format(baseExpenses)}
      color="accent"
    />
    <StatCard
      icon={Wallet}
      label="Dinero libre"
      value={copFormatter.format(baseFree)}
      sub={baseFree < 0 ? 'Déficit mensual' : undefined}
      color={baseFree < 0 ? 'warning' : 'primary'}
    />
    <StatCard
      icon={Target}
      label="Tasa de ahorro"
      value={`${savingsRate.toFixed(1)}%`}
      sub={
        savingsRate < 0  ? 'Gastas más de lo que ganas' :
        savingsRate < 10 ? 'Margen bajo' : 'Buen ritmo'
      }
      color={savingsColor(savingsRate)}
    />
  </div>
)

export default StatsSummary
