import { TrendingDown } from 'lucide-react'

import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'
import type { DebtGridItem } from '../../types/spending-analysis.types'

interface DebtGridProps {
    debts: DebtGridItem[]
    onDebtClick?: (debt: DebtGridItem) => void
    owedPaymentsTotal?: number
    onOwedPaymentsClick?: () => void
    informalLoansCount?: number
    onInformalLoansClick?: () => void
}

const DEBT_CATEGORY_LABEL: Record<string, string> = {
    vivienda:  'Vivienda',
    vehiculo:  'Vehículo',
    educacion: 'Educación',
    tarjeta:   'Tarjeta',
    personal:  'Personal',
    otro:      'Otro',
}

const DebtGrid = ({ debts, onDebtClick, owedPaymentsTotal = 0, onOwedPaymentsClick, informalLoansCount = 0, onInformalLoansClick }: DebtGridProps) => {
    const { formatCurrency } = useUserPreferences()

    if (debts.length === 0 && owedPaymentsTotal === 0 && informalLoansCount === 0) return null

    return (
        <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <TrendingDown size={15} className="text-orange-500" />
                    <h3 className="text-sm font-semibold text-secondary-900 dark:text-white uppercase tracking-wide">Deudas</h3>
                </div>
                <span className="text-xs text-secondary-400 dark:text-secondary-500">Pagos en el período</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {owedPaymentsTotal > 0 && (
                    <div
                        onClick={onOwedPaymentsClick}
                        className={`rounded-xl p-3.5 border border-purple-200 dark:border-purple-800 bg-purple-50/30 dark:bg-purple-900/10 ${
                            onOwedPaymentsClick ? 'cursor-pointer hover:border-purple-400 dark:hover:border-purple-600 hover:shadow-sm transition-all' : ''
                        }`}
                    >
                        <div className="flex items-start justify-between mb-2.5">
                            <div className="min-w-0 flex-1 mr-2">
                                <p className="text-sm font-medium text-secondary-900 dark:text-white truncate">Pagos de deudas</p>
                                <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">Deudas informales</p>
                            </div>
                            <span className="text-xs font-semibold px-1.5 py-0.5 rounded-full border flex-shrink-0 border-purple-200 dark:border-purple-700 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400">
                                Obligación
                            </span>
                        </div>
                        <div className="h-1.5 bg-secondary-100 dark:bg-secondary-700 rounded-full overflow-hidden mb-2" />
                        <div className="flex justify-between text-xs text-secondary-400 dark:text-secondary-500">
                            <span className="font-semibold text-purple-700 dark:text-purple-400">{formatCurrency(owedPaymentsTotal)}</span>
                            <span>pagado este período</span>
                        </div>
                    </div>
                )}
                {informalLoansCount > 0 && (
                    <div
                        onClick={onInformalLoansClick}
                        className={`rounded-xl p-3.5 border border-blue-200 dark:border-blue-800 bg-blue-50/30 dark:bg-blue-900/10 ${
                            onInformalLoansClick ? 'cursor-pointer hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-sm transition-all' : ''
                        }`}
                    >
                        <div className="flex items-start justify-between mb-2.5">
                            <div className="min-w-0 flex-1 mr-2">
                                <p className="text-sm font-medium text-secondary-900 dark:text-white truncate">Préstamos informales</p>
                                <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">Movimientos vinculados a cobros</p>
                            </div>
                            <span className="text-xs font-semibold px-1.5 py-0.5 rounded-full border flex-shrink-0 border-blue-200 dark:border-blue-700 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">
                                {informalLoansCount} mov.
                            </span>
                        </div>
                        <div className="h-1.5 bg-secondary-100 dark:bg-secondary-700 rounded-full overflow-hidden mb-2" />
                        <div className="flex justify-between text-xs text-secondary-400 dark:text-secondary-500">
                            <span className="font-semibold text-blue-700 dark:text-blue-400">Ver por período</span>
                            <span>clic para analizar</span>
                        </div>
                    </div>
                )}
                {debts.map(debt => {
                    const hasPaid = debt.paid_this_period > 0
                    const pct = debt.monthly_payment > 0
                        ? Math.min((debt.paid_this_period / debt.monthly_payment) * 100, 100)
                        : 0

                    return (
                        <div
                            key={debt.debt_id}
                            onClick={() => onDebtClick?.(debt)}
                            className={`rounded-xl p-3.5 border border-secondary-100 dark:border-secondary-700 ${
                                onDebtClick ? 'cursor-pointer hover:border-orange-300 dark:hover:border-orange-700 hover:shadow-sm transition-all' : ''
                            }`}
                        >
                            <div className="flex items-start justify-between mb-2.5">
                                <div className="min-w-0 flex-1 mr-2">
                                    <p className="text-sm font-medium text-secondary-900 dark:text-white truncate">{debt.name}</p>
                                    <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">
                                        {DEBT_CATEGORY_LABEL[debt.category] ?? debt.category}
                                    </p>
                                </div>
                                <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full border flex-shrink-0 ${
                                    hasPaid
                                        ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-800'
                                        : 'bg-secondary-50 dark:bg-secondary-700 text-secondary-500 dark:text-secondary-400 border-secondary-200 dark:border-secondary-600'
                                }`}>
                                    {hasPaid ? formatCurrency(debt.paid_this_period) : 'Sin pagos'}
                                </span>
                            </div>

                            <div className="h-1.5 bg-secondary-100 dark:bg-secondary-700 rounded-full overflow-hidden mb-2">
                                <div
                                    className="h-full rounded-full bg-orange-400 dark:bg-orange-500 transition-all duration-500"
                                    style={{ width: `${pct}%` }}
                                />
                            </div>

                            <div className="flex justify-between text-xs text-secondary-400 dark:text-secondary-500">
                                <span>Cuota: {formatCurrency(debt.monthly_payment)}</span>
                                <span>Saldo: {formatCurrency(debt.current_value)}</span>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default DebtGrid
