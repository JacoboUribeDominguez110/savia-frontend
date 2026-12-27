import { useMemo } from 'react'
import { TrendingUp, TrendingDown, Search, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import { useTransactionsList, PER_PAGE_OPTIONS } from '../hooks/useTransactionsList'
import { useDebts } from '../../debts/hooks/useDebts'
import type { Transaction, TransactionType } from '../types/transactions.types'

interface TransactionsListProps {
    transactions: Transaction[]
    isLoading: boolean
    error: string | null
    onTransactionClick?: (transaction: Transaction) => void
    selectionMode?: boolean
    selectedIds?: Set<string>
    onToggleSelect?: (id: string) => void
    groupByBudget?: boolean
}

type Filter = 'all' | TransactionType

const FILTERS: { value: Filter; label: string }[] = [
    { value: 'all', label: 'Todas' },
    { value: 'income', label: 'Ingresos' },
    { value: 'expense', label: 'Gastos' },
]

const TransactionsList = ({ transactions, isLoading, error, onTransactionClick, selectionMode, selectedIds, onToggleSelect, groupByBudget }: TransactionsListProps) => {
    const { t } = useTranslation()
    const {
        filter, setFilter,
        search, setSearch,
        page, setPage,
        perPage, setPerPage,
        filtered, paginated,
        totalPages, start, rangeEnd,
    } = useTransactionsList(transactions)
    const { formatCurrency } = useUserPreferences()
    const { owedItems } = useDebts()

    // Map: transactionId → owed_item name (for informal loan badge)
    const informalLoanMap = useMemo(() => {
        const map = new Map<string, string>()
        for (const o of owedItems) {
            for (const txId of o.linked_transaction_ids ?? []) {
                map.set(txId, o.name)
            }
        }
        return map
    }, [owedItems])

    const renderRow = (transaction: Transaction) => {
        const isSelected = selectionMode && (selectedIds?.has(transaction.id) ?? false)
        return (
            <li
                key={transaction.id}
                onClick={() => selectionMode ? onToggleSelect?.(transaction.id) : onTransactionClick?.(transaction)}
                className={`flex items-center gap-4 px-5 py-3.5 transition-colors cursor-pointer ${
                    isSelected ? 'bg-primary-50 dark:bg-primary-900/20' : 'hover:bg-secondary-50 dark:hover:bg-secondary-700/50'
                }`}
            >
                {selectionMode && (
                    <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                        isSelected ? 'bg-primary-500 border-primary-500' : 'border-secondary-300 dark:border-secondary-600'
                    }`}>
                        {isSelected && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                    </div>
                )}
                <div className={`p-2 rounded-lg shrink-0 ${transaction.type === 'income'
                        ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
                        : 'bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400'
                    }`}>
                    {transaction.type === 'income'
                        ? <TrendingUp size={15} />
                        : <TrendingDown size={15} />
                    }
                </div>

                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">{transaction.display_name ?? transaction.name}</p>
                    <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        {transaction.budget_name && (
                            <span className="text-xs text-secondary-600 dark:text-secondary-300 font-medium">{transaction.budget_name}</span>
                        )}
                        {transaction.budget_name && transaction.category_name && (
                            <span className="text-xs text-secondary-300 dark:text-secondary-600">·</span>
                        )}
                        {transaction.category_name && (
                            <span className="text-xs text-secondary-400 dark:text-secondary-500">{transaction.category_name}</span>
                        )}
                        {transaction.payment_source === 'tc' && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400">
                                TC
                            </span>
                        )}
                        {transaction.owed_item_id && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400">
                                Préstamo
                            </span>
                        )}
                        {transaction.linked_cobro_name ? (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">
                                Cobro · {transaction.linked_cobro_name}
                            </span>
                        ) : (!transaction.owed_item_id && informalLoanMap.has(transaction.id)) ? (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">
                                Préstamo · {informalLoanMap.get(transaction.id)}
                            </span>
                        ) : null}
                        {transaction.event_name && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400">
                                {transaction.event_name}
                            </span>
                        )}
                        {(transaction.budget_name || transaction.category_name) && transaction.date && (
                            <span className="text-xs text-secondary-300 dark:text-secondary-600">·</span>
                        )}
                        {transaction.date && (
                            <span className="text-xs text-secondary-400 dark:text-secondary-500">
                                {new Date(transaction.date.slice(0, 10) + 'T12:00:00').toLocaleDateString('es-CO')}
                            </span>
                        )}
                        {transaction.type === 'income' && transaction.real_date && (
                            <>
                                <span className="text-xs text-secondary-300 dark:text-secondary-600">·</span>
                                <span className="text-xs text-secondary-400 dark:text-secondary-500">
                                    real: {new Date(transaction.real_date!.slice(0, 10) + 'T12:00:00').toLocaleDateString('es-CO')}
                                </span>
                            </>
                        )}
                    </div>
                </div>

                {transaction.category_color && (
                    <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: transaction.category_color }}
                    />
                )}

                <p className={`text-sm font-semibold shrink-0 ${transaction.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-secondary-800 dark:text-secondary-200'
                    }`}>
                    {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.value)}
                </p>
            </li>
        )
    }

    if (groupByBudget) {
        const groups = filtered.reduce<Record<string, Transaction[]>>((acc, t) => {
            const key = t.budget_name ?? 'Sin presupuesto'
            if (!acc[key]) acc[key] = []
            acc[key].push(t)
            return acc
        }, {})

        return (
            <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm mt-4">
                <div className="flex items-center justify-between px-5 py-4 border-b border-secondary-100 dark:border-secondary-700">
                    <h2 className="text-base font-semibold text-secondary-900 dark:text-white">Movimientos</h2>
                    <div className="flex gap-1 bg-secondary-100 dark:bg-secondary-900 p-0.5 rounded-lg">
                        {FILTERS.map(f => (
                            <button
                                key={f.value}
                                onClick={() => setFilter(f.value)}
                                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${filter === f.value
                                        ? 'bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white shadow-sm'
                                        : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200'
                                    }`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="relative border-b border-secondary-100 dark:border-secondary-700">
                    <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary-300 dark:text-secondary-500 pointer-events-none" />
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder={`${t('common.search')}...`}
                        className="w-full pl-10 pr-10 py-2.5 text-sm bg-transparent text-secondary-700 dark:text-secondary-200 placeholder:text-secondary-300 dark:placeholder:text-secondary-600 focus:outline-none"
                    />
                    {search && (
                        <button
                            onClick={() => setSearch('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-secondary-300 hover:text-secondary-500 transition-colors"
                        >
                            <X size={13} />
                        </button>
                    )}
                </div>
                {filtered.length === 0 ? (
                    <div className="py-16 text-center text-secondary-400 text-sm">
                        {search ? `Sin resultados para "${search}"` : 'No hay movimientos para mostrar'}
                    </div>
                ) : (
                    Object.entries(groups)
                        .sort(([a], [b]) => a.localeCompare(b, 'es'))
                        .map(([budgetName, txs]) => {
                            const subtotal = txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.value, 0)
                            return (
                                <div key={budgetName}>
                                    <div className="flex items-center justify-between px-5 py-2 bg-secondary-50 dark:bg-secondary-700/50 border-b border-secondary-100 dark:border-secondary-700">
                                        <span className="text-xs font-semibold text-secondary-600 dark:text-secondary-300 uppercase tracking-wide">{budgetName}</span>
                                        <span className="text-xs font-semibold text-secondary-800 dark:text-secondary-200">{formatCurrency(subtotal)}</span>
                                    </div>
                                    <ul className="divide-y divide-secondary-50 dark:divide-secondary-700">
                                        {txs.map(renderRow)}
                                    </ul>
                                </div>
                            )
                        })
                )}
            </div>
        )
    }

    const renderList = () => {
        if (isLoading) return (
            <div className="py-16 text-center text-secondary-400 text-sm">Cargando movimientos...</div>
        )
        if (error) return (
            <div className="py-16 text-center text-red-400 text-sm">{error}</div>
        )
        if (filtered.length === 0) return (
            <div className="py-16 text-center text-secondary-400 text-sm">
                {search ? `Sin resultados para "${search}"` : 'No hay movimientos para mostrar'}
            </div>
        )
        return (
            <ul className="divide-y divide-secondary-50 dark:divide-secondary-700">
                {paginated.map(renderRow)}
            </ul>
        )
    }

    return (
        <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm mt-4">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-secondary-100 dark:border-secondary-700">
                <h2 className="text-base font-semibold text-secondary-900 dark:text-white">Movimientos</h2>
                <div className="flex gap-1 bg-secondary-100 dark:bg-secondary-900 p-0.5 rounded-lg">
                    {FILTERS.map(f => (
                        <button
                            key={f.value}
                            onClick={() => setFilter(f.value)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${filter === f.value
                                    ? 'bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white shadow-sm'
                                    : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200'
                                }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="relative border-b border-secondary-100 dark:border-secondary-700">
                <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary-300 dark:text-secondary-500 pointer-events-none" />
                <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder={`${t('common.search')}...`}
                    className="w-full pl-10 pr-10 py-2.5 text-sm bg-transparent text-secondary-700 dark:text-secondary-200 placeholder:text-secondary-300 dark:placeholder:text-secondary-600 focus:outline-none"
                />
                {search && (
                    <button
                        onClick={() => setSearch('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-secondary-300 hover:text-secondary-500 transition-colors"
                    >
                        <X size={13} />
                    </button>
                )}
            </div>

            {renderList()}

            {!isLoading && !error && filtered.length > 0 && (
                <div className="flex items-center justify-between px-5 py-3 border-t border-secondary-100 dark:border-secondary-700">
                    <span className="text-xs text-secondary-400 dark:text-secondary-500">
                        {start + 1}–{rangeEnd} de {filtered.length}
                    </span>

                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => setPage(p => p - 1)}
                            disabled={page === 1}
                            className="p-1.5 rounded-lg text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200 hover:bg-secondary-100 dark:hover:bg-secondary-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                        >
                            <ChevronLeft size={14} />
                        </button>
                        <span className="text-xs text-secondary-600 dark:text-secondary-400 min-w-[4rem] text-center">
                            {page} / {totalPages}
                        </span>
                        <button
                            onClick={() => setPage(p => p + 1)}
                            disabled={page === totalPages}
                            className="p-1.5 rounded-lg text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200 hover:bg-secondary-100 dark:hover:bg-secondary-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                        >
                            <ChevronRight size={14} />
                        </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <span className="text-xs text-secondary-400 dark:text-secondary-500">Filas:</span>
                        <select
                            value={perPage}
                            onChange={e => { setPerPage(Number(e.target.value)); setPage(1) }}
                            className="text-xs border border-secondary-200 dark:border-secondary-700 rounded-lg px-2 py-1 bg-white dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300 focus:outline-none focus:ring-1 focus:ring-primary-500 cursor-pointer"
                        >
                            {PER_PAGE_OPTIONS.map(n => (
                                <option key={n} value={n}>{n}</option>
                            ))}
                        </select>
                    </div>
                </div>
            )}
        </div>
    )
}

export default TransactionsList
