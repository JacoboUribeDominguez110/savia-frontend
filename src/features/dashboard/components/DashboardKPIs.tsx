import { useEffect, useState } from 'react'
import { TrendingUp, TrendingDown, Wallet, AlertCircle, PiggyBank, BarChart2 } from 'lucide-react'
import { useSelector } from 'react-redux'

import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import { fetchAllDebts } from '../../debts/api/debts.api'
import type { FinancialHeroData } from '../types/dashboard.types'
import type { RootState } from '../../../store'

interface DashboardKPIsProps {
    financialHero: FinancialHeroData | null
    isLoading: boolean
}

interface KPIChip {
    label: string
    value: string
    icon: React.ElementType
    accent?: 'positive' | 'negative' | 'neutral'
}

const DashboardKPIs = ({ financialHero, isLoading }: DashboardKPIsProps) => {
    const { formatCurrency } = useUserPreferences()
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const [totalDebt, setTotalDebt] = useState<number | null>(null)
    const [debtsLoading, setDebtsLoading] = useState(true)

    useEffect(() => {
        if (!userId) return
        const load = async () => {
            try {
                const res = await fetchAllDebts()
                if (res.success) {
                    const sum = (res.data.debts ?? [])
                        .filter(d => !d.is_archived)
                        .reduce((acc, d) => acc + (d.current_value ?? 0), 0)
                    setTotalDebt(sum)
                }
            } catch {
                setTotalDebt(null)
            } finally {
                setDebtsLoading(false)
            }
        }
        load()
    }, [userId])

    if (isLoading) {
        return (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 p-4 space-y-2 animate-pulse">
                        <div className="h-3 w-16 bg-secondary-100 dark:bg-secondary-700 rounded" />
                        <div className="h-5 w-24 bg-secondary-100 dark:bg-secondary-700 rounded" />
                    </div>
                ))}
            </div>
        )
    }

    const income = financialHero?.incomesTotal ?? 0
    const expenses = financialHero?.expensesTotal ?? 0
    const balance = income - expenses
    const savingsRate = income > 0 ? Math.round(((income - expenses) / income) * 100) : 0
    const budgetUsedPct = income > 0 ? Math.min(Math.round((expenses / income) * 100), 100) : 0

    const chips: KPIChip[] = [
        {
            label: 'Ingresos',
            value: formatCurrency(income),
            icon: TrendingUp,
            accent: 'neutral',
        },
        {
            label: 'Gastos',
            value: formatCurrency(expenses),
            icon: TrendingDown,
            accent: 'neutral',
        },
        {
            label: 'Balance neto',
            value: formatCurrency(balance),
            icon: Wallet,
            accent: balance >= 0 ? 'positive' : 'negative',
        },
        {
            label: 'Deuda pendiente',
            value: debtsLoading ? '...' : totalDebt !== null ? formatCurrency(totalDebt) : '—',
            icon: AlertCircle,
            accent: 'neutral',
        },
        {
            label: 'Tasa de ahorro',
            value: `${savingsRate}%`,
            icon: PiggyBank,
            accent: savingsRate >= 20 ? 'positive' : savingsRate < 0 ? 'negative' : 'neutral',
        },
        {
            label: '% presupuesto',
            value: `${budgetUsedPct}%`,
            icon: BarChart2,
            accent: budgetUsedPct >= 90 ? 'negative' : budgetUsedPct >= 70 ? 'neutral' : 'positive',
        },
    ]

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {chips.map(chip => {
                const Icon = chip.icon
                const accentClass =
                    chip.accent === 'positive'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : chip.accent === 'negative'
                            ? 'text-red-500 dark:text-red-400'
                            : 'text-secondary-700 dark:text-secondary-200'

                return (
                    <div
                        key={chip.label}
                        className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-4"
                    >
                        <div className="flex items-center gap-1.5 mb-1.5">
                            <Icon size={12} className="text-secondary-400 dark:text-secondary-500 shrink-0" />
                            <p className="text-xs font-semibold text-secondary-400 dark:text-secondary-500 uppercase tracking-wide truncate">
                                {chip.label}
                            </p>
                        </div>
                        <p className={`text-base font-bold truncate ${accentClass}`}>
                            {chip.value}
                        </p>
                    </div>
                )
            })}
        </div>
    )
}

export default DashboardKPIs
