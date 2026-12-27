import { useState } from 'react'
import { ChevronDown, ChevronUp, Check, Pencil, Trash2, Archive, UserCheck, List } from 'lucide-react'
import type { OwedItem } from '../types/debts.types'
import { formatCOP, formatDate, getInitials } from '../helpers/debts.helpers'

interface OwedCardProps {
    item: OwedItem
    onEdit: (item: OwedItem) => void
    onDelete: (id: string) => void
    onMarkPaid: (id: string) => void
    onArchive?: (id: string) => void
    onViewDetail?: (item: OwedItem) => void
}

const OwedCard = ({ item, onEdit, onDelete, onMarkPaid, onArchive, onViewDetail }: OwedCardProps) => {
    const [expanded, setExpanded] = useState(false)
    const isPaid = item.status === 'paid'
    const isOverdue = !isPaid && !!item.expected_payment_date && new Date(item.expected_payment_date) < new Date()

    return (
        <div className={`bg-white dark:bg-secondary-700 rounded-xl border shadow-sm overflow-hidden transition-opacity ${
            isPaid ? 'border-secondary-100 dark:border-secondary-600 opacity-60' : isOverdue ? 'border-red-200 dark:border-red-800' : 'border-secondary-100 dark:border-secondary-600'
        }`}>
            <button
                onClick={() => setExpanded(e => !e)}
                className="w-full px-5 py-4 flex items-center gap-4 text-left hover:bg-secondary-50 dark:hover:bg-secondary-600/50 transition-colors"
            >
                <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-primary-700 dark:text-primary-400">{getInitials(item.name)}</span>
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-secondary-900 dark:text-white">{item.name}</span>
                        {item.direction && (
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                item.direction === 'lent'
                                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                                    : 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400'
                            }`}>
                                {item.direction === 'lent' ? 'Presté' : 'Me prestaron'}
                            </span>
                        )}
                        {item.linked_user_name && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400">
                                <UserCheck size={9} />
                                {item.linked_user_name}
                            </span>
                        )}
                        {isPaid && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary-100 text-primary-700">Pagado</span>
                        )}
                        {isOverdue && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-600">Vencido</span>
                        )}
                    </div>
                    <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">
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

                <div className="text-secondary-300 dark:text-secondary-500 shrink-0">
                    {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
            </button>

            {expanded && (
                <div className="px-5 pb-5 border-t border-secondary-100 dark:border-secondary-600">
                    <div className="grid grid-cols-2 gap-x-6 gap-y-4 mt-4">
                        {item.loan_date && (
                            <div className="col-span-2">
                                <p className="text-xs text-secondary-400 dark:text-secondary-500 mb-0.5">Fecha del préstamo</p>
                                <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200">{formatDate(item.loan_date)}</p>
                            </div>
                        )}
                        <div>
                            <p className="text-xs text-secondary-400 dark:text-secondary-500 mb-0.5">Último pago</p>
                            <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200">{formatDate(item.last_payment_date)}</p>
                        </div>
                        <div>
                            <p className="text-xs text-secondary-400 dark:text-secondary-500 mb-0.5">Se espera para</p>
                            <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200">{formatDate(item.expected_payment_date)}</p>
                        </div>
                        {item.notes && (
                            <div className="col-span-2">
                                <p className="text-xs text-secondary-400 dark:text-secondary-500 mb-0.5">Notas</p>
                                <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200">{item.notes}</p>
                            </div>
                        )}
                    </div>

                    <div className="flex gap-2 mt-4">
                        {!isPaid && (
                            <button
                                onClick={() => onMarkPaid(item.id)}
                                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium text-primary-600 dark:text-primary-400 border border-primary-200 dark:border-primary-800 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                            >
                                <Check size={13} /> Marcar pagado
                            </button>
                        )}
                        {isPaid && onArchive && (
                            <button
                                onClick={() => onArchive(item.id)}
                                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-800 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors"
                            >
                                <Archive size={13} /> Archivar
                            </button>
                        )}
                        {onViewDetail && (
                            <button
                                onClick={() => onViewDetail(item)}
                                className="flex items-center justify-center px-3 py-2 rounded-lg text-sm font-medium text-secondary-500 dark:text-secondary-400 border border-secondary-200 dark:border-secondary-500 hover:bg-secondary-50 dark:hover:bg-secondary-600 transition-colors"
                                title="Ver detalle"
                            >
                                <List size={13} />
                            </button>
                        )}
                        <button
                            onClick={() => onEdit(item)}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium text-secondary-600 dark:text-secondary-300 border border-secondary-200 dark:border-secondary-500 hover:bg-secondary-50 dark:hover:bg-secondary-600 transition-colors"
                        >
                            <Pencil size={13} /> Editar
                        </button>
                        <button
                            onClick={() => onDelete(item.id)}
                            className="flex items-center justify-center px-3 py-2 rounded-lg text-sm font-medium text-red-500 border border-red-100 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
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
