import { useState } from 'react'
import { ChevronDown, ChevronUp, Pencil, Trash2, ArrowDownLeft, ArrowUpRight, Archive } from 'lucide-react'
import type { Debt } from '../types/debts.types'
import { formatCOP, formatDate, CATEGORY_LABELS, CATEGORY_COLORS, FREQUENCY_LABELS } from '../helpers/debts.helpers'

interface DebtCardProps {
    debt: Debt
    onEdit: (debt: Debt) => void
    onDelete: (id: string) => void
    onArchive?: (id: string) => void
    onBalanceAdjust?: (id: string, value: number) => void
}

const DebtCard = ({ debt, onEdit, onDelete, onArchive, onBalanceAdjust }: DebtCardProps) => {
    const [expanded, setExpanded] = useState(false)
    const [confirmDelete, setConfirmDelete] = useState(false)
    const [localAdjust, setLocalAdjust] = useState<string | null>(null)
    const isCard = debt.category === 'tarjeta'
    const paid = debt.original_value - debt.current_value
    const percentPaid = Math.max(0, Math.min(100, (paid / debt.original_value) * 100))

    const payments = (debt.linked_transactions ?? []).filter(t => t.charge_type !== 'charge')
    const charges = (debt.linked_transactions ?? []).filter(t => t.charge_type === 'charge')

    const cardDetails = [
        ['Saldo TC', formatCOP(debt.calculated_balance ?? debt.current_value)],
        ...(debt.calculated_balance != null ? [['Saldo manual', formatCOP(debt.current_value)]] : []),
        ['Tasa de interés', `${debt.interest_rate}% EA`],
        ...(debt.due_date ? [['Día de corte', `Día ${debt.due_date}`]] : []),
        ['Categoría', CATEGORY_LABELS[debt.category]],
    ]

    const debtDetails = [
        ['Valor original', formatCOP(debt.original_value)],
        ['Valor actual', formatCOP(debt.current_value)],
        ['Tasa de interés', `${debt.interest_rate}% EA`],
        ['Frecuencia', FREQUENCY_LABELS[debt.payment_frequency]],
        ['Fecha inicio', formatDate(debt.start_date)],
        ['Fecha fin', formatDate(debt.end_date)],
        ...(debt.due_date ? [['Día de pago', `Día ${debt.due_date} de cada mes`]] : []),
        ['Categoría', CATEGORY_LABELS[debt.category]],
    ]

    return (
        <div className="bg-white dark:bg-secondary-700 rounded-xl border border-secondary-100 dark:border-secondary-600 shadow-sm overflow-hidden">
            <button
                onClick={() => { setExpanded(e => !e); setConfirmDelete(false) }}
                className="w-full px-5 py-4 flex items-center gap-4 text-left hover:bg-secondary-50 dark:hover:bg-secondary-600/50 transition-colors"
            >
                <div className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-0.5" />

                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-secondary-900 dark:text-white">{debt.name}</span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${CATEGORY_COLORS[debt.category]}`}>
                            {CATEGORY_LABELS[debt.category]}
                        </span>
                    </div>
                    <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5 truncate">{debt.creditor_name} · {debt.interest_rate}% EA</p>
                </div>

                <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-secondary-900 dark:text-white">{formatCOP(isCard && debt.calculated_balance != null ? debt.calculated_balance : debt.current_value)}</p>
                    <p className="text-xs text-secondary-400 dark:text-secondary-500">
                        {isCard ? `abono est. ${formatCOP(debt.monthly_payment)}/mes` : `${formatCOP(debt.monthly_payment)}/mes`}
                    </p>
                </div>

                <div className="text-secondary-300 dark:text-secondary-500 shrink-0">
                    {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
            </button>

            {expanded && (
                <div className="px-5 pb-5 border-t border-secondary-100 dark:border-secondary-600">
                    <div className="grid grid-cols-2 gap-x-6 gap-y-4 mt-4">
                        {(isCard ? cardDetails : debtDetails).map(([label, val]) => (
                            <div key={label}>
                                <p className="text-xs text-secondary-400 dark:text-secondary-500 mb-0.5">{label}</p>
                                <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200">{val}</p>
                            </div>
                        ))}
                    </div>

                    {isCard && debt.initial_balance != null && onBalanceAdjust && (
                        <div className="mt-4 flex items-center justify-between gap-2">
                            <span className="text-xs text-secondary-500 dark:text-secondary-400">Ajuste de conciliación</span>
                            <input
                                type="number"
                                step="1000"
                                value={localAdjust ?? (debt.balance_adjustment ?? 0)}
                                onChange={e => setLocalAdjust(e.target.value)}
                                onBlur={() => {
                                    const val = parseFloat(localAdjust ?? '') || 0
                                    onBalanceAdjust(debt.id, val)
                                    setLocalAdjust(null)
                                }}
                                className="w-28 px-2 py-1 text-xs text-right border border-secondary-200 dark:border-secondary-600 rounded-lg bg-transparent text-secondary-700 dark:text-secondary-300 focus:outline-none focus:ring-1 focus:ring-primary-400 focus:bg-white dark:focus:bg-secondary-700"
                            />
                        </div>
                    )}

                    {!isCard && (
                        <div className="mt-4">
                            <div className="flex justify-between text-xs text-secondary-400 dark:text-secondary-500 mb-1.5">
                                <span>Pagado</span>
                                <span>{percentPaid.toFixed(0)}% · {formatCOP(paid)}</span>
                            </div>
                            <div className="h-2 bg-secondary-100 dark:bg-secondary-600 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-primary-500 rounded-full transition-all"
                                    style={{ width: `${percentPaid}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {payments.length > 0 && (
                        <div className="mt-4">
                            <p className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-2">Pagos vinculados</p>
                            <div className="space-y-1.5 max-h-40 overflow-y-auto">
                                {payments.map(t => (
                                    <div key={t.id} className="flex items-center justify-between gap-2 text-xs py-1.5 px-2.5 bg-secondary-50 dark:bg-secondary-600 rounded-lg">
                                        <div className="flex items-center gap-1.5 min-w-0">
                                            <ArrowDownLeft size={11} className="text-primary-500 shrink-0" />
                                            <span className="text-secondary-600 dark:text-secondary-300 truncate">{t.name}</span>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <span className="font-medium text-secondary-800 dark:text-secondary-200">{formatCOP(t.value)}</span>
                                            <span className="text-secondary-400 dark:text-secondary-500 ml-1.5">{new Date(t.date + 'T00:00:00').toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {charges.length > 0 && (
                        <div className="mt-4">
                            <p className="text-xs font-medium text-red-400 dark:text-red-400 mb-2">Cargos TC</p>
                            <div className="space-y-1.5 max-h-40 overflow-y-auto">
                                {charges.map(t => (
                                    <div key={t.id} className="flex items-center justify-between gap-2 text-xs py-1.5 px-2.5 bg-red-50 dark:bg-red-900/10 rounded-lg">
                                        <div className="flex items-center gap-1.5 min-w-0">
                                            <ArrowUpRight size={11} className="text-red-400 shrink-0" />
                                            <span className="text-secondary-600 dark:text-secondary-300 truncate">{t.name}</span>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <span className="font-medium text-red-600 dark:text-red-400">{formatCOP(t.value)}</span>
                                            <span className="text-secondary-400 dark:text-secondary-500 ml-1.5">{new Date(t.date + 'T00:00:00').toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex gap-2 mt-4">
                        <button
                            onClick={() => onEdit(debt)}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium text-secondary-600 dark:text-secondary-300 border border-secondary-200 dark:border-secondary-500 hover:bg-secondary-50 dark:hover:bg-secondary-600 transition-colors"
                        >
                            <Pencil size={13} /> Editar
                        </button>
                        {onArchive && (
                            <button
                                onClick={() => onArchive(debt.id)}
                                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium text-orange-500 border border-orange-100 dark:border-orange-900/50 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors"
                            >
                                <Archive size={13} /> Archivar
                            </button>
                        )}
                        {!confirmDelete ? (
                            <button
                                onClick={() => setConfirmDelete(true)}
                                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium text-red-500 border border-red-100 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                            >
                                <Trash2 size={13} /> Eliminar
                            </button>
                        ) : (
                            <div className="flex-1 flex gap-1">
                                <button
                                    onClick={() => setConfirmDelete(false)}
                                    className="flex-1 py-2 rounded-lg text-xs font-medium text-secondary-500 border border-secondary-200 dark:border-secondary-600 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={() => { onDelete(debt.id); setConfirmDelete(false) }}
                                    className="flex-1 py-2 rounded-lg text-xs font-medium text-white bg-red-500 hover:bg-red-600 transition-colors"
                                >
                                    ¿Eliminar?
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

export default DebtCard
