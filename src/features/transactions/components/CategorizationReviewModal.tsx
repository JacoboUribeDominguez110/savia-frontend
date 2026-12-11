import { ChevronDown, ChevronUp, Rows3 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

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

const AssignSelect = ({
    value,
    budgets,
    debts,
    activeGoals,
    archivedBudgets,
    onChange,
}: {
    value: string
    budgets: { id: string | number; name: string; type: string }[]
    debts: { id: string; name: string; creditor_name: string }[]
    activeGoals: { id: string; title: string }[]
    archivedBudgets: { id: number; name: string; type: string }[]
    onChange: (v: string) => void
}) => (
    <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full px-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-lg text-sm bg-white dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
    >
        <option value="">Sin asignación</option>
        {budgets.length > 0 && (
            <optgroup label="Presupuestos">
                {budgets.map(b => (
                    <option key={`budget:${b.id}`} value={`budget:${b.id}`}>
                        {b.name} ({b.type})
                    </option>
                ))}
            </optgroup>
        )}
        {debts.length > 0 && (
            <optgroup label="Deudas">
                {debts.map(d => (
                    <option key={`debt:${d.id}`} value={`debt:${d.id}`}>
                        {d.name} ({d.creditor_name})
                    </option>
                ))}
            </optgroup>
        )}
        {activeGoals.length > 0 && (
            <optgroup label="Objetivos">
                {activeGoals.map(g => (
                    <option key={`goal:${g.id}`} value={`goal:${g.id}`}>
                        {g.title}
                    </option>
                ))}
            </optgroup>
        )}
        {archivedBudgets.length > 0 && (
            <optgroup label="Presupuestos archivados">
                {archivedBudgets.map(b => (
                    <option key={`budget:${b.id}`} value={`budget:${b.id}`}>
                        {b.name} ({b.type === 'scheduled' ? 'Programado' : 'Variable'})
                    </option>
                ))}
            </optgroup>
        )}
    </select>
)

const CategorizationReviewModal = ({ groups, onClose, onComplete }: Props) => {
    const { t } = useTranslation()
    const { budgets, debts, activeGoals, archivedBudgets, assignments, setAssignment, desglosados, toggleDesglose, assignedCount, isLoading, handleApply } =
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
                            <div key={group.merchant_name} className="border border-secondary-100 dark:border-secondary-700 rounded-xl overflow-hidden">
                                {/* Header del grupo */}
                                <div className="p-3 space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">{group.merchant_name}</p>
                                            <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">
                                                {formatCOP(groupTotal)} · {group.count} {group.count === 1 ? 'transacción' : 'transacciones'}
                                            </p>
                                        </div>
                                        {group.count > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => toggleDesglose(group.merchant_name)}
                                                title={isDesglosado ? 'Agrupar' : 'Desglosar'}
                                                className="shrink-0 flex items-center gap-1 px-2 py-1 text-xs text-secondary-500 dark:text-secondary-400 border border-secondary-200 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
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
                                            <AssignSelect
                                                value={assignments[group.merchant_name]?.value ?? ''}
                                                budgets={budgets}
                                                debts={debts}
                                                activeGoals={activeGoals}
                                                archivedBudgets={archivedBudgets}
                                                onChange={v => setAssignment(group.merchant_name, 'value', v)}
                                            />
                                            {assignments[group.merchant_name]?.value.startsWith('budget:') && (
                                                <label className="flex items-center gap-2 cursor-pointer select-none">
                                                    <input
                                                        type="checkbox"
                                                        checked={assignments[group.merchant_name].save_rule}
                                                        onChange={e => setAssignment(group.merchant_name, 'save_rule', e.target.checked)}
                                                        className="rounded accent-primary-500"
                                                    />
                                                    <span className="text-xs text-secondary-500 dark:text-secondary-400">Recordar para próximas importaciones</span>
                                                </label>
                                            )}
                                        </>
                                    )}
                                </div>

                                {/* Filas individuales al desglosar */}
                                {isDesglosado && (
                                    <div className="border-t border-secondary-100 dark:border-secondary-700 divide-y divide-secondary-50 dark:divide-secondary-700">
                                        {group.transactions.map(t => (
                                            <div key={t.id} className="px-3 py-2 space-y-1.5 bg-secondary-50/40 dark:bg-secondary-700/30">
                                                <div className="flex items-center justify-between text-xs text-secondary-500 dark:text-secondary-400">
                                                    <span>{new Date(t.date + 'T00:00:00').toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                                                    <span className="font-medium text-secondary-700 dark:text-secondary-300">{formatCOP(t.value)}</span>
                                                </div>
                                                <AssignSelect
                                                    value={assignments[t.id]?.value ?? ''}
                                                    budgets={budgets}
                                                    debts={debts}
                                                    activeGoals={activeGoals}
                                                    archivedBudgets={archivedBudgets}
                                                    onChange={v => setAssignment(t.id, 'value', v)}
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
                        className="flex-1 py-2.5 border border-secondary-200 dark:border-secondary-600 text-secondary-700 dark:text-secondary-300 font-medium rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-sm"
                    >
                        {t('common.cancel')}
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
