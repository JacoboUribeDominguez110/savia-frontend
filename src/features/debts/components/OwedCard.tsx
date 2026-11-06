import { useState } from 'react'
import { ChevronDown, ChevronUp, Check, Pencil, Trash2 } from 'lucide-react'
import type { OwedItem } from '../types/debts.types'
import { formatCOP, formatDate, getInitials } from '../helpers/debts.helpers'

interface OwedCardProps {
    item: OwedItem
    onEdit: (item: OwedItem) => void
    onDelete: (id: string) => void
    onMarkPaid: (id: string) => void
}

const OwedCard = ({ item, onEdit, onDelete, onMarkPaid }: OwedCardProps) => {
    const [expanded, setExpanded] = useState(false)
    const isPaid = item.status === 'paid'
    const isOverdue = !isPaid && !!item.expected_payment_date && new Date(item.expected_payment_date) < new Date()

    return (
        <div className={`bg-white rounded-xl border shadow-sm overflow-hidden transition-opacity ${
            isPaid ? 'border-secondary-100 opacity-60' : isOverdue ? 'border-red-200' : 'border-secondary-100'
        }`}>
            <button
                onClick={() => setExpanded(e => !e)}
                className="w-full px-5 py-4 flex items-center gap-4 text-left hover:bg-secondary-50 transition-colors"
            >
                <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-primary-700">{getInitials(item.name)}</span>
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-secondary-900">{item.name}</span>
                        {isPaid && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary-100 text-primary-700">Pagado</span>
                        )}
                        {isOverdue && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-600">Vencido</span>
                        )}
                    </div>
                    <p className="text-xs text-secondary-400 mt-0.5">
                        {item.expected_payment_date
                            ? `Esperado: ${formatDate(item.expected_payment_date)}`
                            : 'Sin fecha acordada'}
                    </p>
                </div>

                <div className="text-right shrink-0">
                    <p className={`text-sm font-bold ${isPaid ? 'text-secondary-400 line-through' : 'text-primary-600'}`}>
                        {formatCOP(item.amount)}
                    </p>
                </div>

                <div className="text-secondary-300 shrink-0">
                    {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
            </button>

            {expanded && (
                <div className="px-5 pb-5 border-t border-secondary-100">
                    <div className="grid grid-cols-2 gap-x-6 gap-y-4 mt-4">
                        <div>
                            <p className="text-xs text-secondary-400 mb-0.5">Último pago</p>
                            <p className="text-sm font-medium text-secondary-800">{formatDate(item.last_payment_date)}</p>
                        </div>
                        <div>
                            <p className="text-xs text-secondary-400 mb-0.5">Se espera para</p>
                            <p className="text-sm font-medium text-secondary-800">{formatDate(item.expected_payment_date)}</p>
                        </div>
                        {item.notes && (
                            <div className="col-span-2">
                                <p className="text-xs text-secondary-400 mb-0.5">Notas</p>
                                <p className="text-sm font-medium text-secondary-800">{item.notes}</p>
                            </div>
                        )}
                    </div>

                    <div className="flex gap-2 mt-4">
                        {!isPaid && (
                            <button
                                onClick={() => onMarkPaid(item.id)}
                                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium text-primary-600 border border-primary-200 hover:bg-primary-50 transition-colors"
                            >
                                <Check size={13} /> Marcar pagado
                            </button>
                        )}
                        <button
                            onClick={() => onEdit(item)}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium text-secondary-600 border border-secondary-200 hover:bg-secondary-50 transition-colors"
                        >
                            <Pencil size={13} /> Editar
                        </button>
                        <button
                            onClick={() => onDelete(item.id)}
                            className="flex items-center justify-center px-3 py-2 rounded-lg text-sm font-medium text-red-500 border border-red-100 hover:bg-red-50 transition-colors"
                        >
                            <Trash2 size={13} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default OwedCard
