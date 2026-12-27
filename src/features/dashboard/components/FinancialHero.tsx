import { TrendingUp, TrendingDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import type { FinancialHeroData } from '../types/dashboard.types'

interface FinancialHeroProps {
    data: FinancialHeroData | null
    isLoading: boolean
}

const FinancialHero = ({ data, isLoading }: FinancialHeroProps) => {
    const { t } = useTranslation()
    const { formatCurrency } = useUserPreferences()
    const navigate = useNavigate()
    const remaining = data?.balance ?? 0
    const income = data?.incomesTotal ?? 0
    const usedPercent = income > 0 ? Math.min(((income - remaining) / income) * 100, 100) : 0
    const isPositive = remaining >= 0

    if (isLoading) {
        return (
            <div className="w-full h-40 bg-secondary-100 dark:bg-secondary-800 rounded-2xl animate-pulse" />
        )
    }

    return (
        <div className={`relative overflow-hidden rounded-2xl p-6 text-white ${isPositive
            ? 'bg-gradient-to-br from-emerald-700 to-emerald-900 dark:from-emerald-800 dark:to-emerald-950'
            : 'bg-gradient-to-br from-red-500 to-red-700 dark:from-rose-900 dark:to-red-950'
            }`}>
            <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-white/5" />
            <div className="absolute -bottom-10 -right-2 w-56 h-56 rounded-full bg-white/5" />

            <div className="relative">
                <div className="flex items-start justify-between mb-1">
                    <p className="text-sm font-medium text-white/70 uppercase tracking-wide">{t('dashboard.remainingMoney')}</p>
                    <span className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full bg-white/15">
                        {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {isPositive ? t('dashboard.positive') : t('dashboard.deficit')}
                    </span>
                </div>

                <p className="text-4xl font-bold tracking-tight mb-5">
                    {formatCurrency(remaining)}
                </p>

                <div className="mb-2">
                    <div className="flex justify-between text-xs text-white/60 mb-1.5">
                        <span>{t('dashboard.incomeUsed', { pct: usedPercent.toFixed(0) })}</span>
                        <span>{t('dashboard.available', { pct: (100 - usedPercent).toFixed(0) })}</span>
                    </div>
                    <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-500 ${usedPercent >= 90 ? 'bg-red-300' : usedPercent >= 70 ? 'bg-yellow-300' : 'bg-white'
                                }`}
                            style={{ width: `${usedPercent}%` }}
                        />
                    </div>
                </div>

                <div className="flex justify-between mt-4 pt-4 border-t border-white/15">
                    <button
                        onClick={() => navigate('/transactions')}
                        className="text-left hover:opacity-80 transition-opacity"
                        title="Ver transacciones"
                    >
                        <p className="text-xs text-white/60">{t('dashboard.monthlyExpenses')}</p>
                        <p className="text-sm font-semibold underline decoration-white/30 underline-offset-2">
                            {data ? formatCurrency(data.expensesTotal) : '—'}
                        </p>
                    </button>
                    <div className="text-right">
                        <p className="text-xs text-white/60">{t('dashboard.monthlyIncome')}</p>
                        <p className="text-sm font-semibold">{formatCurrency(income)}</p>
                    </div>
                </div>

            </div>
        </div>
    )
}

export default FinancialHero
