import { TrendingDown, TrendingUp, Scale } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { formatCOP } from '../helpers/debts.helpers'

interface StatProps {
    icon: LucideIcon
    label: string
    value: string
    sub: string
    valueColor: string
}

const Stat = ({ icon: Icon, label, value, sub, valueColor }: StatProps) => (
    <div className="flex items-start gap-4 px-6 py-5">
        <div className="p-2.5 rounded-xl bg-secondary-100 dark:bg-secondary-700 shrink-0">
            <Icon size={18} className="text-secondary-600 dark:text-secondary-400" />
        </div>
        <div>
            <p className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-1">{label}</p>
            <p className={`text-xl font-bold ${valueColor}`}>{value}</p>
            <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">{sub}</p>
        </div>
    </div>
)

interface DebtHeroProps {
    totalDebt: number
    totalOwed: number
    netBalance: number
    monthlyPaymentTotal: number
    debtCount: number
    owedCount: number
}

const DebtHero = ({ totalDebt, totalOwed, netBalance, monthlyPaymentTotal, debtCount, owedCount }: DebtHeroProps) => (
    <div className="bg-white dark:bg-secondary-800 rounded-2xl shadow-sm border border-secondary-100 dark:border-secondary-700 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-secondary-100 dark:divide-secondary-700">
            <Stat
                icon={TrendingDown}
                label="Total que debo"
                value={formatCOP(totalDebt)}
                sub={`${debtCount} deuda${debtCount !== 1 ? 's' : ''} activa${debtCount !== 1 ? 's' : ''}`}
                valueColor="text-red-500"
            />
            <Stat
                icon={TrendingUp}
                label="Me deben"
                value={formatCOP(totalOwed)}
                sub={`${owedCount} pendiente${owedCount !== 1 ? 's' : ''}`}
                valueColor="text-primary-600"
            />
            <Stat
                icon={Scale}
                label="Balance neto"
                value={`${netBalance >= 0 ? '+' : ''}${formatCOP(netBalance)}`}
                sub={netBalance >= 0 ? 'Posición favorable' : 'Posición negativa'}
                valueColor={netBalance >= 0 ? 'text-primary-600' : 'text-red-500'}
            />
        </div>
        <div className="px-6 py-3 bg-secondary-50 dark:bg-secondary-900 border-t border-secondary-100 dark:border-secondary-700 flex items-center justify-between">
            <span className="text-xs text-secondary-500 dark:text-secondary-400">Cuota mensual total comprometida</span>
            <span className="text-sm font-bold text-secondary-900 dark:text-white">{formatCOP(monthlyPaymentTotal)}<span className="text-xs font-normal text-secondary-400 dark:text-secondary-500"> / mes</span></span>
        </div>
    </div>
)

export default DebtHero
