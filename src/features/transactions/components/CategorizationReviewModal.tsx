import Modal from '../../../components/shared/modal/Modal'
import { useCategorizationReview } from '../hooks/useCategorizationReview'
import type { MerchantGroup } from '../types/transactions.types'

interface Props {
    groups: MerchantGroup[]
    onClose: () => void
    onComplete: () => void
}

const CategorizationReviewModal = ({ groups, onClose, onComplete }: Props) => {
    const { budgets, assignments, setAssignment, assignedCount, isLoading, handleApply } =
        useCategorizationReview(groups, () => { onComplete(); onClose() })

    const totalTransactions = groups.reduce((s, g) => s + g.count, 0)

    return (
        <Modal isOpen title="Categorizar sin presupuesto" onClose={onClose}>
            <div className="space-y-4">
                <p className="text-sm text-secondary-500">
                    {totalTransactions} {totalTransactions === 1 ? 'transacción' : 'transacciones'} de{' '}
                    {groups.length} {groups.length === 1 ? 'comercio' : 'comercios'} sin presupuesto asignado.
                </p>

                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                    {groups.map(group => (
                        <div key={group.merchant_name} className="p-3 border border-secondary-100 rounded-xl space-y-2">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-medium text-secondary-800 truncate">{group.merchant_name}</span>
                                <span className="text-xs text-secondary-400 bg-secondary-100 px-2 py-0.5 rounded-full shrink-0">
                                    {group.count} {group.count === 1 ? 'transacción' : 'transacciones'}
                                </span>
                            </div>

                            <select
                                value={assignments[group.merchant_name]?.budget_id ?? ''}
                                onChange={e => setAssignment(group.merchant_name, 'budget_id', e.target.value)}
                                className="w-full px-3 py-2 border border-secondary-200 rounded-lg text-sm bg-white text-secondary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            >
                                <option value="">Sin presupuesto</option>
                                {budgets.map(budget => (
                                    <option key={`${budget.type}-${budget.id}`} value={budget.id}>
                                        {budget.name} ({budget.type})
                                    </option>
                                ))}
                            </select>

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
                        </div>
                    ))}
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
