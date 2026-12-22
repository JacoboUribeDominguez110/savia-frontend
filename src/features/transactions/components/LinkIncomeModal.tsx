import { useState, useEffect } from 'react'
import { Search, Calendar } from 'lucide-react'
import { useSelector } from 'react-redux'

import Modal from '../../../components/shared/modal/Modal'
import { getLinkableExpenses, linkReimbursement, setPendingReimbursement } from '../api/transactions.api'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import { useToast } from '../../../hooks/useToast'
import type { IncomeSummaryItem } from '../api/transactions.api'
import type { LinkableExpenseItem } from '../api/transactions.api'
import type { RootState } from '../../../store'

interface Props {
    income: IncomeSummaryItem
    onClose: () => void
    onSuccess: () => void
}

const LinkIncomeModal = ({ income, onClose, onSuccess }: Props) => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const { formatCurrency } = useUserPreferences()
    const { showSuccess, showError } = useToast()

    const [expenses, setExpenses] = useState<LinkableExpenseItem[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [selectedId, setSelectedId] = useState<string | null>(null)
    const [isLinking, setIsLinking] = useState(false)
    const [visibleCount, setVisibleCount] = useState(20)

    const PAGE_SIZE = 20

    const displayName = income.display_name ?? income.name

    useEffect(() => {
        getLinkableExpenses(income.id)
            .then(res => setExpenses(res.data))
            .catch(() => showError('No se pudieron cargar los gastos'))
            .finally(() => setIsLoading(false))
    }, [income.id])

    const filtered = expenses.filter(e => {
        const q = search.toLowerCase()
        return e.name.toLowerCase().includes(q) || (e.display_name?.toLowerCase() ?? '').includes(q)
    })

    const visible = filtered.slice(0, visibleCount)
    const hasMore = filtered.length > visibleCount

    const handleSearch = (value: string) => {
        setSearch(value)
        setVisibleCount(PAGE_SIZE)
    }

    const handleLink = async () => {
        if (!selectedId) return
        try {
            setIsLinking(true)
            await linkReimbursement(selectedId, income.id, userId)
            if (income.is_pending_reimbursement) {
                await setPendingReimbursement(income.id, false)
            }
            showSuccess('Reembolso asignado')
            onSuccess()
        } catch {
            showError('No se pudo asignar el reembolso')
            setIsLinking(false)
        }
    }

    return (
        <Modal isOpen title={`Asignar "${displayName}" como reembolso`} onClose={onClose} size="lg">
            <div className="space-y-4">
                <p className="text-xs text-secondary-500 dark:text-secondary-400">
                    Ingreso de <span className="font-semibold text-green-600 dark:text-green-400">{formatCurrency(income.value)}</span> — selecciona el gasto que cubre.
                </p>

                <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" />
                    <input
                        type="text"
                        placeholder="Buscar gasto..."
                        value={search}
                        onChange={e => handleSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-800 text-secondary-900 dark:text-white placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                </div>

                <div className="max-h-96 overflow-y-auto space-y-1.5 pr-1">
                    {isLoading ? (
                        <div className="space-y-2">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="h-12 bg-secondary-100 dark:bg-secondary-700 rounded-lg animate-pulse" />
                            ))}
                        </div>
                    ) : filtered.length === 0 ? (
                        <p className="text-sm text-secondary-400 text-center py-6">No hay gastos disponibles</p>
                    ) : (
                        <>
                            {visible.map(expense => (
                                <button
                                    key={expense.id}
                                    type="button"
                                    onClick={() => setSelectedId(expense.id)}
                                    className={`w-full flex items-center justify-between gap-3 p-3 rounded-lg border text-left ${
                                        selectedId === expense.id
                                            ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/20'
                                            : 'border-secondary-100 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700'
                                    }`}
                                >
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-secondary-900 dark:text-white truncate">
                                            {expense.display_name ?? expense.name}
                                        </p>
                                        {expense.display_name && (
                                            <p className="text-xs text-secondary-400 dark:text-secondary-500 truncate">{expense.name}</p>
                                        )}
                                        <span className="flex items-center gap-1 text-xs text-secondary-400 dark:text-secondary-500">
                                            <Calendar size={10} />
                                            {expense.date.slice(0, 10)}
                                        </span>
                                    </div>
                                    <span className="text-sm font-semibold text-secondary-700 dark:text-secondary-300 flex-shrink-0">
                                        {formatCurrency(expense.value)}
                                    </span>
                                </button>
                            ))}
                            {hasMore && (
                                <button
                                    type="button"
                                    onClick={() => setVisibleCount(c => c + PAGE_SIZE)}
                                    className="w-full py-2 text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 font-medium"
                                >
                                    Ver {Math.min(PAGE_SIZE, filtered.length - visibleCount)} más de {filtered.length} resultados
                                </button>
                            )}
                        </>
                    )}
                </div>

                <div className="flex gap-3 pt-1">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 py-2.5 border border-secondary-200 dark:border-secondary-600 text-secondary-700 dark:text-secondary-300 font-medium rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-sm"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={handleLink}
                        disabled={!selectedId || isLinking}
                        className="flex-1 py-2.5 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm"
                    >
                        {isLinking ? 'Asignando...' : 'Asignar'}
                    </button>
                </div>
            </div>
        </Modal>
    )
}

export default LinkIncomeModal
