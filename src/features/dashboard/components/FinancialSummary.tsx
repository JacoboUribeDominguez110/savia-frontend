import { DollarSign, Wallet, TrendingDown, TrendingUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import FinancialSummaryLoader from './loaders/FinancialSummaryLoader'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import { useExpenses } from '../../expenses/hooks/useExpenses'

import type { FinancialSummaryData } from '../types/dashboard.types'

interface FinancialSummaryProps {
    data: FinancialSummaryData | null
    isLoading: boolean
}

const FinancialSummary = ({ data, isLoading }: FinancialSummaryProps) => {
    const { t } = useTranslation()
    const { scheduledExpenses, variableExpenses } = useExpenses()
    const { formatCurrency } = useUserPreferences()

    const monthlySalary = data?.salary ?? 0
    const biweeklySalary = monthlySalary / 2

    const biweeklyTotal = (() => {
        let total = 0
        scheduledExpenses.forEach(e => { total += parseFloat(e.amount) / 2 })
        variableExpenses.forEach(e => { total += parseFloat(e.unit_value) / 2 })
        return total
    })()

    const remaining = biweeklySalary - biweeklyTotal

    if (isLoading) {
        return (
            <div className="space-y-3">
                <p className="text-xs font-semibold text-secondary-500 uppercase tracking-wide">{t('dashboard.financialSummary')}</p>
                <FinancialSummaryLoader />
            </div>
        )
    }

    return (
        <div className="space-y-3">
            <p className="text-xs font-semibold text-secondary-500 uppercase tracking-wide">{t('dashboard.financialSummary')}</p>

            <div className="grid grid-cols-2 gap-4">
                <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-5 hover:shadow-md transition-shadow duration-200">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">{t('dashboard.monthlySalary')}</h3>
                        <div className="bg-gradient-to-br from-primary-400 to-accent-500 p-1.5 rounded-lg">
                            <DollarSign size={13} className="text-white" />
                        </div>
                    </div>
                    <p className="text-xl font-bold text-primary-600">{formatCurrency(monthlySalary)}</p>
                </div>

                <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-5 hover:shadow-md transition-shadow duration-200">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">{t('dashboard.totalSavings')}</h3>
                        <div className="bg-gradient-to-br from-primary-400 to-accent-500 p-1.5 rounded-lg">
                            <Wallet size={13} className="text-white" />
                        </div>
                    </div>
                    <p className="text-xl font-bold text-primary-600">{formatCurrency(data?.totalBalance ?? 0)}</p>
                </div>

                <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-5 hover:shadow-md transition-shadow duration-200">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">{t('dashboard.estimatedExpenses')}</h3>
                        <div className="bg-accent-100 dark:bg-accent-900/30 p-1.5 rounded-lg">
                            <TrendingDown size={13} className="text-accent-600 dark:text-accent-400" />
                        </div>
                    </div>
                    <p className="text-xl font-bold text-accent-600 dark:text-accent-400">{formatCurrency(biweeklyTotal)}</p>
                </div>

                <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-5 hover:shadow-md transition-shadow duration-200">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">{t('dashboard.estimatedRemainder')}</h3>
                        <div className={`${remaining >= 0 ? 'bg-primary-100 dark:bg-primary-900/30' : 'bg-accent-100 dark:bg-accent-900/30'} p-1.5 rounded-lg`}>
                            <TrendingUp size={13} className={remaining >= 0 ? 'text-primary-600' : 'text-accent-600'} />
                        </div>
                    </div>
                    <p className={`text-xl font-bold ${remaining >= 0 ? 'text-primary-600' : 'text-accent-600'}`}>
                        {formatCurrency(remaining)}
                    </p>
                </div>
            </div>
        </div>
    )
}

export default FinancialSummary
