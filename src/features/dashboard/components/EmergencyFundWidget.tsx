import { ShieldCheck, ShieldAlert, ShieldX, Shield, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useEmergencyFund } from '../hooks/useEmergencyFund'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import type { EmergencyFundStatus } from '../../goals/api/goals.api'

const STATUS_CONFIG: Record<EmergencyFundStatus, {
  label: string
  color: string
  bg: string
  border: string
  icon: typeof ShieldCheck
}> = {
  critical: { label: 'Crítico',    color: 'text-red-600',    bg: 'bg-red-50',    border: 'border-red-200',    icon: ShieldX },
  low:      { label: 'Bajo',       color: 'text-amber-600',  bg: 'bg-amber-50',  border: 'border-amber-200',  icon: ShieldAlert },
  good:     { label: 'Bien',       color: 'text-primary-600', bg: 'bg-primary-50', border: 'border-primary-200', icon: ShieldCheck },
  excellent:{ label: 'Excelente',  color: 'text-teal-600',   bg: 'bg-teal-50',   border: 'border-teal-200',   icon: ShieldCheck },
}

const BAR_COLOR: Record<EmergencyFundStatus, string> = {
  critical:  'from-red-400 to-red-500',
  low:       'from-amber-400 to-amber-500',
  good:      'from-primary-400 to-accent-500',
  excellent: 'from-teal-400 to-teal-500',
}

const EmergencyFundWidget = () => {
  const { t } = useTranslation()
  const { data, isLoading } = useEmergencyFund()
  const navigate = useNavigate()
  const { formatCurrency } = useUserPreferences()

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 shadow-sm p-5 animate-pulse">
        <div className="h-4 w-40 bg-secondary-100 dark:bg-secondary-700 rounded mb-4" />
        <div className="h-2.5 w-full bg-secondary-100 dark:bg-secondary-700 rounded-full mb-3" />
        <div className="h-4 w-56 bg-secondary-100 dark:bg-secondary-700 rounded" />
      </div>
    )
  }

  // No emergency fund configured
  if (!data || !data.goal) {
    const recommended = data?.monthly_fixed_expenses
      ? formatCurrency(data.monthly_fixed_expenses * 3)
      : null

    return (
      <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 shadow-sm p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-secondary-100 dark:bg-secondary-700">
              <Shield size={18} className="text-secondary-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-secondary-900 dark:text-white">{t('goals.emergencyFund')}</h3>
              <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">Sin configurar</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/goals')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 text-white rounded-lg text-xs font-medium hover:bg-primary-700 transition-colors shrink-0"
          >
            Configurar
            <ArrowRight size={12} />
          </button>
        </div>
        {recommended && (
          <p className="mt-3 text-xs text-secondary-500 dark:text-secondary-400 bg-secondary-50 dark:bg-secondary-700 rounded-lg px-3 py-2">
            Recomendado: <span className="font-semibold text-secondary-700 dark:text-secondary-200">{recommended}</span>
            {' '}(3 meses de gastos fijos · {data ? formatCurrency(data.monthly_fixed_expenses) : ''}/mes)
          </p>
        )}
      </div>
    )
  }

  const cfg = STATUS_CONFIG[data.status]
  const StatusIcon = cfg.icon
  const pct = Math.min(Math.round((data.coverage_months / data.target_months) * 100), 100)

  return (
    <div className={`bg-white dark:bg-secondary-800 rounded-2xl border ${cfg.border} dark:border-secondary-700 shadow-sm p-5`}>
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${cfg.bg}`}>
            <StatusIcon size={18} className={cfg.color} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-secondary-900 dark:text-white">{t('goals.emergencyFund')}</h3>
            <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5 truncate max-w-[180px]">{data.goal.title}</p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className={`text-lg font-bold ${cfg.color}`}>
            {data.coverage_months.toFixed(1)}
            <span className="text-sm font-medium"> meses</span>
          </p>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
            {cfg.label}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="w-full bg-secondary-100 dark:bg-secondary-700 rounded-full h-2 overflow-hidden">
          <div
            className={`h-2 rounded-full bg-gradient-to-r ${BAR_COLOR[data.status]} transition-all duration-700`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex justify-between mt-1.5 text-xs text-secondary-400 dark:text-secondary-500">
          <span>{formatCurrency(data.goal.current_amount)}</span>
          <span>{t('goals.targetLabel')} {formatCurrency(data.target_amount)}</span>
        </div>
      </div>

      {/* Footer info */}
      <div className="flex items-center justify-between text-xs text-secondary-500 dark:text-secondary-400 pt-2 border-t border-secondary-100 dark:border-secondary-700">
        <span>
          Cubre <span className="font-medium text-secondary-700 dark:text-secondary-200">{data.coverage_months.toFixed(1)}</span> de{' '}
          <span className="font-medium text-secondary-700 dark:text-secondary-200">{data.target_months.toFixed(0)}</span> meses recomendados
        </span>
        {data.goal.monthly_savings && (
          <span className="font-medium text-secondary-600 dark:text-secondary-300">
            +{formatCurrency(data.goal.monthly_savings)}/mes
          </span>
        )}
      </div>
    </div>
  )
}

export default EmergencyFundWidget
