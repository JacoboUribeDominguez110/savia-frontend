import { TrendingUp, TrendingDown, Wallet, Target } from 'lucide-react'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'

type StatColor = 'primary' | 'accent' | 'info' | 'warning'

const PALETTE: Record<StatColor, { bg: string; icon: string; val: string }> = {
  primary: { bg: 'bg-primary-50 dark:bg-primary-900/20', icon: 'bg-primary-100 dark:bg-primary-900/30 text-primary-600', val: 'text-primary-700 dark:text-primary-400' },
  accent:  { bg: 'bg-accent-50 dark:bg-accent-900/20',  icon: 'bg-accent-100 dark:bg-accent-900/30 text-accent-600',   val: 'text-accent-700 dark:text-accent-400'  },
  info:    { bg: 'bg-blue-50 dark:bg-blue-900/20',    icon: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600',        val: 'text-blue-700 dark:text-blue-400'    },
  warning: { bg: 'bg-amber-50 dark:bg-amber-900/20',   icon: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600',      val: 'text-amber-700 dark:text-amber-400'   },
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
        <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-0.5">{label}</p>
        <p className={`text-lg font-bold leading-tight ${p.val}`}>{value}</p>
        {sub && <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">{sub}</p>}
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

const StatsSummary = ({ baseIncome, baseExpenses, baseFree, savingsRate }: StatsSummaryProps) => {
  const { formatCurrency } = useUserPreferences()
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <StatCard
        icon={TrendingUp}
        label="Ingreso mensual"
        value={formatCurrency(baseIncome)}
        color="primary"
      />
      <StatCard
        icon={TrendingDown}
        label="Gastos totales"
        value={formatCurrency(baseExpenses)}
        color="accent"
      />
      <StatCard
        icon={Wallet}
        label="Dinero libre"
        value={formatCurrency(baseFree)}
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
}

export default StatsSummary
