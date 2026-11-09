import { ChevronDown, ChevronUp, Rows3 } from 'lucide-react'

import Modal from '../../../components/shared/modal/Modal'
import { useCategorizationReview } from '../hooks/useCategorizationReview'
import type { MerchantGroup } from '../types/transactions.types'

interface Props {
    groups: MerchantGroup[]
    onClose: () => void
    onComplete: () => void
}

const formatCOP = (value: number) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value)

const BudgetSelect = ({
    value,
    budgets,
    onChange,
}: {
    value: string
    budgets: { id: string; name: string; type: string }[]
    onChange: (v: string) => void
}) => (
    <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full px-3 py-2 border border-secondary-200 rounded-lg text-sm bg-white text-secondary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
    >
        <option value="">Sin presupuesto</option>
        {budgets.map(budget => (
            <option key={`${budget.type}-${budget.id}`} value={budget.id}>
                {budget.name} ({budget.type})
            </option>
        ))}
    </select>
)

const CategorizationReviewModal = ({ groups, onClose, onComplete }: Props) => {
    const { budgets, assignments, setAssignment, desglosados, toggleDesglose, assignedCount, isLoading, handleApply } =
        useCategorizationReview(groups, () => { onComplete(); onClose() })

    const totalTransactions = groups.reduce((s, g) => s + g.count, 0)

    return (
        <Modal isOpen title="Categorizar sin presupuesto" onClose={onClose} size="lg">
            <div className="space-y-4">
                <p className="text-sm text-secondary-500">
                    {totalTransactions} {totalTransactions === 1 ? 'transacción' : 'transacciones'} de{' '}
                    {groups.length} {groups.length === 1 ? 'comercio' : 'comercios'} sin presupuesto asignado.
                </p>

                <div className="space-y-3 max-h-[55vh] overflow-y-auto pr-1">
                    {groups.map(group => {
                        const isDesglosado = desglosados.has(group.merchant_name)
                        const groupTotal = group.transactions.reduce((s, t) => s + t.value, 0)

                        return (
                            <div key={group.merchant_name} className="border border-secondary-100 rounded-xl overflow-hidden">
                                {/* Header del grupo */}
                                <div className="p-3 space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-secondary-800 truncate">{group.merchant_name}</p>
                                            <p className="text-xs text-secondary-400 mt-0.5">
                                                {formatCOP(groupTotal)} · {group.count} {group.count === 1 ? 'transacción' : 'transacciones'}
                                            </p>
                                        </div>
                                        {group.count > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => toggleDesglose(group.merchant_name)}
                                                title={isDesglosado ? 'Agrupar' : 'Desglosar'}
                                                className="shrink-0 flex items-center gap-1 px-2 py-1 text-xs text-secondary-500 border border-secondary-200 rounded-lg hover:bg-secondary-50 transition-colors"
                                            >
                                                <Rows3 size={12} />
                                                {isDesglosado ? (
                                                    <><ChevronUp size={12} /> Agrupar</>
                                                ) : (
                                                    <><ChevronDown size={12} /> Desglosar</>
                                                )}
                                            </button>
                                        )}
                                    </div>

                                    {!isDesglosado && (
                                        <>
                                            <BudgetSelect
                                                value={assignments[group.merchant_name]?.budget_id ?? ''}
                                                budgets={budgets}
                                                onChange={v => setAssignment(group.merchant_name, 'budget_id', v)}
                                            />
                                            {assignments[group.merchant_name]?.budget_id && (
                                                <label className="flex items-center gap-2 cursor-pointer select-none">
                                                    <input
                                                        type="checkbox"
                                                        checked={assignments[group.merchant_name].save_rule}
                                                        onChange={e => setAssignment(group.merchant_name, 'save_rule', e.target.checked)}
                                                        className="rounded accent-primary-500"
                                                    />
                                                    <span className="text-xs text-secondary-500">Recordar para próximas importaciones</span>
                                                </label>
                                            )}
                                        </>
                                    )}
                                </div>

                                {/* Filas individuales al desglosar */}
                                {isDesglosado && (
                                    <div className="border-t border-secondary-100 divide-y divide-secondary-50">
                                        {group.transactions.map(t => (
                                            <div key={t.id} className="px-3 py-2 space-y-1.5 bg-secondary-50/40">
                                                <div className="flex items-center justify-between text-xs text-secondary-500">
                                                    <span>{new Date(t.date + 'T00:00:00').toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                                                    <span className="font-medium text-secondary-700">{formatCOP(t.value)}</span>
                                                </div>
                                                <BudgetSelect
                                                    value={assignments[t.id]?.budget_id ?? ''}
                                                    budgets={budgets}
                                                    onChange={v => setAssignment(t.id, 'budget_id', v)}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>

                <div className="flex gap-3 pt-1">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 py-2.5 border border-secondary-200 text-secondary-700 font-medium rounded-xl hover:bg-secondary-50 transition-colors text-sm"
                    >
                        Omitir
                    </button>
                    <button
                        type="button"
                        onClick={handleApply}
                        disabled={assignedCount === 0 || isLoading}
                        className="flex-1 py-2.5 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 active:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm"
                    >
                        {isLoading ? 'Aplicando...' : `Aplicar${assignedCount > 0 ? ` (${assignedCount})` : ''}`}
                    </button>
                </div>
            </div>
        </Modal>
    )
}

export default CategorizationReviewModal
