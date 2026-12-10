import { CreditCard, ExternalLink } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { useDebts } from '../../debts/hooks/useDebts'
import { CATEGORY_LABELS } from '../../debts/helpers/debts.helpers'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'

const DebtBudgetTable = () => {
    const { debts, monthlyPaymentTotal, isLoading } = useDebts()
    const navigate = useNavigate()
    const { formatCurrency } = useUserPreferences()

    const activeDebts = debts.filter(d => d.monthly_payment > 0)

    return (
        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                    <div className="bg-red-50 p-2 rounded-lg">
                        <CreditCard size={20} className="text-red-500" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-secondary-900">Presupuesto de Deudas</h3>
                        <p className="text-sm text-secondary-600">Abonos mensuales estimados a deudas activas</p>
                    </div>
                </div>
                <button
                    onClick={() => navigate('/debts')}
                    className="flex items-center gap-1.5 text-xs font-medium text-primary-600 hover:text-primary-700 px-3 py-1.5 rounded-lg hover:bg-primary-50 transition-colors"
                >
                    <ExternalLink size={13} />
                    Gestionar deudas
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-secondary-200">
                            <th className="text-left py-3 px-4 font-medium text-secondary-700">Deuda</th>
                            <th className="text-left py-3 px-4 font-medium text-secondary-700">Acreedor</th>
                            <th className="text-left py-3 px-4 font-medium text-secondary-700">Categoría</th>
                            <th className="text-right py-3 px-4 font-medium text-secondary-700">Abono mensual</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr>
                                <td colSpan={4} className="text-center py-8 text-sm text-secondary-400">
                                    Cargando deudas...
                                </td>
                            </tr>
                        ) : activeDebts.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="text-center py-8 text-sm text-secondary-400">
                                    No hay deudas con abono mensual registrado
                                </td>
                            </tr>
                        ) : (
                            activeDebts.map(debt => (
                                <tr key={debt.id} className="border-b border-secondary-100 hover:bg-secondary-50 transition-colors">
                                    <td className="py-3 px-4">
                                        <span className="text-sm font-medium text-secondary-900">{debt.name}</span>
                                    </td>
                                    <td className="py-3 px-4 text-sm text-secondary-600">{debt.creditor_name}</td>
                                    <td className="py-3 px-4">
                                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-red-50 text-red-600">
                                            {CATEGORY_LABELS[debt.category]}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 text-right text-sm font-semibold text-secondary-900">
                                        {formatCurrency(debt.monthly_payment)}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                    {activeDebts.length > 0 && (
                        <tfoot>
                            <tr className="border-t-2 border-secondary-200">
                                <td colSpan={3} className="py-3 px-4 text-sm font-semibold text-secondary-700">
                                    Total mensual deudas
                                </td>
                                <td className="py-3 px-4 text-right text-base font-bold text-red-600">
                                    {formatCurrency(monthlyPaymentTotal)}
                                </td>
                            </tr>
                        </tfoot>
                    )}
                </table>
            </div>
        </div>
    )
}

export default DebtBudgetTable
