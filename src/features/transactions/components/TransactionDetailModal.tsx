import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import { Trash2, Handshake, X, ArrowDownLeft, Plus, Loader2, Scissors, MapPin, Link2, ChevronLeft, CreditCard, Target, Wallet, Landmark } from 'lucide-react'
import DatePicker from '../../../components/shared/DatePicker'
import { useTranslation } from 'react-i18next'

import Modal from '../../../components/shared/modal/Modal'
import { useTransactionDetail } from '../hooks/useTransactionDetail'
import { useEvents } from '../../events/hooks/useEvents'
import { addTransactionToEvent, removeTransactionFromEvent } from '../../events/api/events.api'
import { useReimbursements } from '../hooks/useReimbursements'
import { useIncomeReimbursements } from '../hooks/useIncomeReimbursements'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import SplitTransactionModal from './SplitTransactionModal'
import { linkTransactionToOwedItem, unlinkTransactionFromOwedItem } from '../../debts/api/debts.api'
import type { OwedItem } from '../../debts/types/debts.types'
import type { RootState } from '../../../store'

import type { Transaction } from '../types/transactions.types'

interface TransactionDetailModalProps {
    transaction: Transaction | null
    onClose: () => void
    onSuccess: () => void
}

interface ReimbursementsSectionProps {
    expenseId: string
    expenseValue: number
}

const ReimbursementsSection = ({ expenseId, expenseValue }: ReimbursementsSectionProps) => {
    const { formatCurrency } = useUserPreferences()
    const { reimbursements, linkableIncomes, isLoading, isLoadingLinkable, link, unlink, totalReimbursed } = useReimbursements(expenseId)
    const [showPicker, setShowPicker] = useState(false)
    const [search, setSearch] = useState('')

    const netAmount = Math.max(expenseValue - totalReimbursed, 0)

    return (
        <div className="border border-secondary-100 dark:border-secondary-600 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <ArrowDownLeft size={15} className="text-secondary-400 dark:text-secondary-500 shrink-0" />
                    <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Reembolsos</span>
                </div>
                {totalReimbursed > 0 && (
                    <span className="text-xs text-secondary-400 dark:text-secondary-500">
                        Neto: <span className="font-semibold text-secondary-700 dark:text-secondary-200">{formatCurrency(netAmount)}</span>
                    </span>
                )}
            </div>

            {isLoading ? (
                <div className="flex justify-center py-2">
                    <Loader2 size={16} className="animate-spin text-secondary-400" />
                </div>
            ) : (
                <>
                    {reimbursements.length > 0 && (
                        <div className="space-y-1.5">
                            {reimbursements.map(r => (
                                <div key={r.income_id} className="flex items-center justify-between py-1 px-2 bg-primary-50 dark:bg-primary-900/10 rounded-lg">
                                    <div className="min-w-0">
                                        <p className="text-xs font-medium text-secondary-800 dark:text-secondary-200 truncate">{r.name}</p>
                                        <p className="text-[10px] text-secondary-400 dark:text-secondary-500">{r.date}</p>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0 ml-2">
                                        <span className="text-xs font-semibold text-primary-600 dark:text-primary-400">{formatCurrency(r.value)}</span>
                                        <button
                                            type="button"
                                            onClick={() => unlink.mutate(r.income_id)}
                                            disabled={unlink.isPending}
                                            className="text-red-400 hover:text-red-600 transition-colors disabled:opacity-40"
                                        >
                                            <X size={12} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {!showPicker ? (
                        <button
                            type="button"
                            onClick={() => { setShowPicker(true); setSearch('') }}
                            className="flex items-center gap-1.5 text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
                        >
                            <Plus size={12} />
                            Agregar reembolso
                        </button>
                    ) : (
                        <div className="space-y-2">
                            {isLoadingLinkable ? (
                                <div className="flex justify-center py-2">
                                    <Loader2 size={14} className="animate-spin text-secondary-400" />
                                </div>
                            ) : (
                                <>
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                        placeholder="Buscar ingreso..."
                                        autoFocus
                                        className="w-full px-3 py-1.5 text-xs border border-secondary-200 dark:border-secondary-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white placeholder-secondary-400"
                                    />
                                    {(() => {
                                        const filtered = linkableIncomes.filter(i =>
                                            i.name.toLowerCase().includes(search.toLowerCase())
                                        )
                                        return filtered.length === 0 ? (
                                            <p className="text-xs text-secondary-400 dark:text-secondary-500 text-center py-1">Sin resultados</p>
                                        ) : (
                                            <div className="max-h-40 overflow-y-auto space-y-1 pr-0.5">
                                                {filtered.map(income => (
                                                    <button
                                                        key={income.income_id}
                                                        type="button"
                                                        onClick={() => { link.mutate(income.income_id); setShowPicker(false) }}
                                                        disabled={link.isPending}
                                                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-secondary-100 dark:border-secondary-600 hover:border-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-colors text-left disabled:opacity-40"
                                                    >
                                                        <div className="min-w-0">
                                                            <p className="text-xs font-medium text-secondary-800 dark:text-secondary-200 truncate">{income.name}</p>
                                                            <p className="text-[10px] text-secondary-400 dark:text-secondary-500">{income.date}</p>
                                                        </div>
                                                        <span className="text-xs font-semibold text-primary-600 dark:text-primary-400 shrink-0 ml-2">{formatCurrency(income.value)}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        )
                                    })()}
                                </>
                            )}
                            <button
                                type="button"
                                onClick={() => setShowPicker(false)}
                                className="text-xs text-secondary-400 hover:text-secondary-600 transition-colors"
                            >
                                Cancelar
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    )
}

const IncomeReimbursementsSection = ({ incomeId }: { incomeId: string }) => {
    const { formatCurrency } = useUserPreferences()
    const { linkedExpenses, linkableExpenses, isLoading, isLoadingLinkable, link, unlink } = useIncomeReimbursements(incomeId)
    const [showPicker, setShowPicker] = useState(false)
    const [search, setSearch] = useState('')

    return (
        <div className="border border-secondary-100 dark:border-secondary-600 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2">
                <ArrowDownLeft size={15} className="text-secondary-400 dark:text-secondary-500 shrink-0" />
                <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Reembolsa</span>
            </div>

            {isLoading ? (
                <div className="flex justify-center py-2">
                    <Loader2 size={16} className="animate-spin text-secondary-400" />
                </div>
            ) : (
                <>
                    {linkedExpenses.length > 0 && (
                        <div className="space-y-1.5">
                            {linkedExpenses.map(e => (
                                <div key={e.expense_id} className="flex items-center justify-between py-1 px-2 bg-primary-50 dark:bg-primary-900/10 rounded-lg">
                                    <div className="min-w-0">
                                        <p className="text-xs font-medium text-secondary-800 dark:text-secondary-200 truncate">{e.display_name ?? e.name}</p>
                                        <p className="text-[10px] text-secondary-400 dark:text-secondary-500">{e.date}</p>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0 ml-2">
                                        <span className="text-xs font-semibold text-primary-600 dark:text-primary-400">{formatCurrency(e.value)}</span>
                                        <button
                                            type="button"
                                            onClick={() => unlink.mutate(e.expense_id)}
                                            disabled={unlink.isPending}
                                            className="text-red-400 hover:text-red-600 transition-colors disabled:opacity-40"
                                        >
                                            <X size={12} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {!showPicker ? (
                        <button
                            type="button"
                            onClick={() => { setShowPicker(true); setSearch('') }}
                            className="flex items-center gap-1.5 text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
                        >
                            <Plus size={12} />
                            Vincular a un gasto
                        </button>
                    ) : (
                        <div className="space-y-2">
                            {isLoadingLinkable ? (
                                <div className="flex justify-center py-2">
                                    <Loader2 size={14} className="animate-spin text-secondary-400" />
                                </div>
                            ) : (
                                <>
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                        placeholder="Buscar gasto..."
                                        autoFocus
                                        className="w-full px-3 py-1.5 text-xs border border-secondary-200 dark:border-secondary-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white placeholder-secondary-400"
                                    />
                                    {(() => {
                                        const filtered = linkableExpenses.filter(e =>
                                            (e.display_name ?? e.name).toLowerCase().includes(search.toLowerCase())
                                        )
                                        return filtered.length === 0 ? (
                                            <p className="text-xs text-secondary-400 dark:text-secondary-500 text-center py-1">Sin resultados</p>
                                        ) : (
                                            <div className="max-h-40 overflow-y-auto space-y-1 pr-0.5">
                                                {filtered.map(expense => (
                                                    <button
                                                        key={expense.id}
                                                        type="button"
                                                        onClick={() => { link.mutate(expense.id); setShowPicker(false) }}
                                                        disabled={link.isPending}
                                                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-secondary-100 dark:border-secondary-600 hover:border-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-colors text-left disabled:opacity-40"
                                                    >
                                                        <div className="min-w-0">
                                                            <p className="text-xs font-medium text-secondary-800 dark:text-secondary-200 truncate">{expense.display_name ?? expense.name}</p>
                                                            <p className="text-[10px] text-secondary-400 dark:text-secondary-500">{expense.date}</p>
                                                        </div>
                                                        <span className="text-xs font-semibold text-primary-600 dark:text-primary-400 shrink-0 ml-2">{formatCurrency(expense.value)}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        )
                                    })()}
                                </>
                            )}
                            <button
                                type="button"
                                onClick={() => setShowPicker(false)}
                                className="text-xs text-secondary-400 hover:text-secondary-600 transition-colors"
                            >
                                Cancelar
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    )
}

interface OwedLinkSectionProps {
    transactionId: string
    owedItems: OwedItem[]
}

const OwedLinkSection = ({ transactionId, owedItems }: OwedLinkSectionProps) => {
    const [showPicker, setShowPicker] = useState(false)
    const [loading, setLoading] = useState(false)
    const queryClient = useQueryClient()
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const lendItems = owedItems.filter(o => o.status === 'pending' && o.direction === 'lent')
    const linked = owedItems.find(o => o.linked_transaction_ids?.includes(transactionId))

    const invalidate = () => queryClient.invalidateQueries({ queryKey: ['debts', userId] })

    const handleLink = async (owedItemId: string) => {
        setLoading(true)
        try {
            await linkTransactionToOwedItem(owedItemId, transactionId)
            await invalidate()
            setShowPicker(false)
        } finally {
            setLoading(false)
        }
    }

    const handleUnlink = async () => {
        if (!linked) return
        setLoading(true)
        try {
            await unlinkTransactionFromOwedItem(linked.id, transactionId)
            await invalidate()
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="border border-secondary-100 dark:border-secondary-600 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2">
                <Landmark size={15} className="text-secondary-400 dark:text-secondary-500 shrink-0" />
                <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Cobro pendiente</span>
            </div>
            {linked ? (
                <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400">{linked.name}</span>
                    <button type="button" onClick={handleUnlink} disabled={loading}
                        className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-600 disabled:opacity-40 transition-colors">
                        <X size={12} />{loading ? 'Quitando...' : 'Desvincular'}
                    </button>
                </div>
            ) : !showPicker ? (
                <button type="button" onClick={() => setShowPicker(true)}
                    className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 transition-colors">
                    <Plus size={12} />Vincular a cobro pendiente
                </button>
            ) : (
                <div className="space-y-2">
                    {lendItems.length === 0 ? (
                        <p className="text-xs text-secondary-400 dark:text-secondary-500 text-center py-1">Sin cobros pendientes activos</p>
                    ) : (
                        <div className="max-h-40 overflow-y-auto space-y-1 pr-0.5">
                            {lendItems.map(o => (
                                <button key={o.id} type="button" onClick={() => handleLink(o.id)} disabled={loading}
                                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-secondary-100 dark:border-secondary-600 hover:border-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-colors text-left disabled:opacity-40">
                                    <span className="text-xs font-medium text-secondary-800 dark:text-secondary-200 truncate">{o.name}</span>
                                </button>
                            ))}
                        </div>
                    )}
                    <button type="button" onClick={() => setShowPicker(false)}
                        className="text-xs text-secondary-400 hover:text-secondary-600 transition-colors">
                        Cancelar
                    </button>
                </div>
            )}
        </div>
    )
}

const TransactionDetailModal = ({ transaction, onClose, onSuccess }: TransactionDetailModalProps) => {
    if (!transaction) return null

    return (
        <TransactionDetailForm
            transaction={transaction}
            onClose={onClose}
            onSuccess={onSuccess}
        />
    )
}

interface FormProps {
    transaction: Transaction
    onClose: () => void
    onSuccess: () => void
}

const TransactionDetailForm = ({ transaction, onClose, onSuccess }: FormProps) => {
    const { t } = useTranslation()
    const { formatCurrency } = useUserPreferences()
    const {
        form, setForm, isLoading, isDeleting, isValid, handleSubmit, handleDelete, activeBudgets, archivedBudgets, debts, activeGoals, owedItems,
        loanName, setLoanName, loanDirection, setLoanDirection,
        isMarkingLoan, isUnmarkingLoan, handleMarkAsLoan, handleUnmarkLoan,
        selectedOwedItemId, setSelectedOwedItemId,
        isLinkingPayment, handleLinkPayment,
    } = useTransactionDetail(transaction, {
        onSuccess: () => { onSuccess(); onClose() },
    })

    const pendingLentItems = owedItems.filter(o => o.status === 'pending' && o.direction === 'lent')

    const [confirmDelete, setConfirmDelete] = useState(false)
    const [showSplit, setShowSplit] = useState(false)
    const [assignView, setAssignView] = useState<null | 'budget' | 'debt' | 'goal'>(null)
    const [advancedView, setAdvancedView] = useState(false)
    const [dismissedSuggestions, setDismissedSuggestions] = useState<string[]>([])

    const suggestedCobros = pendingLentItems.filter(o =>
        !transaction.linked_cobro_name &&
        transaction.value > 0 &&
        Math.abs(o.amount - transaction.value) / transaction.value <= 0.2 &&
        !dismissedSuggestions.includes(o.id)
    )

    const [localEventId, setLocalEventId] = useState(transaction.event_id)
    const [localEventName, setLocalEventName] = useState(transaction.event_name)
    const [showOutingPicker, setShowOutingPicker] = useState(false)
    const [outingLoading, setOutingLoading] = useState(false)
    const { events } = useEvents()

    const handleLinkToEvent = async (eventId: string, eventName: string) => {
        setOutingLoading(true)
        try {
            await addTransactionToEvent(eventId, transaction.id)
            setLocalEventId(eventId)
            setLocalEventName(eventName)
            setShowOutingPicker(false)
        } finally {
            setOutingLoading(false)
        }
    }

    const handleUnlinkFromEvent = async () => {
        if (!localEventId) return
        setOutingLoading(true)
        try {
            await removeTransactionFromEvent(localEventId, transaction.id)
            setLocalEventId(null)
            setLocalEventName(null)
        } finally {
            setOutingLoading(false)
        }
    }

    const title = transaction.type === 'expense' ? 'Editar gasto' : 'Editar ingreso'

    const assignedBudget = [...activeBudgets, ...archivedBudgets].find(b => String(b.id) === form.budget_id)
    const assignedDebt = debts.find(d => d.id === form.debt_id)
    const assignedGoal = activeGoals.find(g => g.id === form.goal_id)

    if (assignView !== null) {
        const tabs: { key: 'budget' | 'debt' | 'goal'; label: string; icon: React.ReactNode }[] = [
            { key: 'budget', label: 'Presupuesto', icon: <Wallet size={13} /> },
            { key: 'debt', label: 'Deuda', icon: <CreditCard size={13} /> },
            { key: 'goal', label: 'Objetivo', icon: <Target size={13} /> },
        ]
        const listMap = {
            budget: [...activeBudgets, ...archivedBudgets].map(b => ({ id: String(b.id), label: `${b.name} (${b.type})`, selected: String(b.id) === form.budget_id })),
            debt: debts.map(d => ({ id: d.id, label: `${d.name} (${d.creditor_name})`, selected: d.id === form.debt_id })),
            goal: activeGoals.map(g => ({ id: g.id, label: g.title, selected: g.id === form.goal_id })),
        }
        const currentList = listMap[assignView]
        const handleSelect = (id: string) => {
            if (assignView === 'budget') setForm(f => ({ ...f, budget_id: f.budget_id === id ? '' : id }))
            else if (assignView === 'debt') setForm(f => ({ ...f, debt_id: f.debt_id === id ? '' : id }))
            else setForm(f => ({ ...f, goal_id: f.goal_id === id ? '' : id }))
        }
        return (
            <Modal isOpen title="Asignar" onClose={onClose}>
                <div className="space-y-4">
                    <button type="button" onClick={() => setAssignView(null)} className="flex items-center gap-1.5 text-sm text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200 transition-colors">
                        <ChevronLeft size={15} /> Volver al detalle
                    </button>
                    <div className="flex gap-1 p-0.5 bg-secondary-100 dark:bg-secondary-700 rounded-xl">
                        {tabs.map(tab => (
                            <button key={tab.key} type="button" onClick={() => setAssignView(tab.key)}
                                className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-lg transition-colors ${assignView === tab.key ? 'bg-white dark:bg-secondary-600 text-secondary-900 dark:text-white shadow-sm' : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-300'}`}>
                                {tab.icon}{tab.label}
                            </button>
                        ))}
                    </div>
                    <div className="space-y-1.5 max-h-72 overflow-y-auto pr-0.5">
                        <button type="button" onClick={() => handleSelect('')}
                            className={`w-full text-left px-3 py-2.5 rounded-xl border text-sm transition-colors ${
                                (assignView === 'budget' ? !form.budget_id : assignView === 'debt' ? !form.debt_id : !form.goal_id)
                                    ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 font-medium'
                                    : 'border-secondary-100 dark:border-secondary-700 text-secondary-500 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-700'
                            }`}>
                            Sin asignar
                        </button>
                        {currentList.map(item => (
                            <button key={item.id} type="button" onClick={() => handleSelect(item.id)}
                                className={`w-full text-left px-3 py-2.5 rounded-xl border text-sm transition-colors ${
                                    item.selected
                                        ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 font-medium'
                                        : 'border-secondary-100 dark:border-secondary-700 text-secondary-800 dark:text-secondary-200 hover:bg-secondary-50 dark:hover:bg-secondary-700'
                                }`}>
                                {item.label}
                            </button>
                        ))}
                    </div>
                    {assignView === 'debt' && form.debt_id && (
                        <div className="p-3 border border-secondary-100 dark:border-secondary-700 rounded-xl space-y-2">
                            <p className="text-xs font-medium text-secondary-500 dark:text-secondary-400">Tipo de cargo TC</p>
                            <div className="flex gap-2">
                                {(['payment', 'charge'] as const).map(ct => (
                                    <button key={ct} type="button"
                                        onClick={() => setForm(f => ({ ...f, charge_type: ct }))}
                                        className={`flex-1 py-2 text-xs font-medium rounded-lg border transition-colors ${
                                            form.charge_type === ct
                                                ? ct === 'charge'
                                                    ? 'border-red-400 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                                                    : 'border-primary-400 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                                                : 'border-secondary-100 dark:border-secondary-700 text-secondary-500 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-700'
                                        }`}>
                                        {ct === 'payment' ? 'Pago' : 'Cargo'}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    <button type="button" onClick={() => setAssignView(null)}
                        className="w-full py-2.5 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 transition-colors text-sm">
                        Confirmar
                    </button>
                </div>
            </Modal>
        )
    }

    if (advancedView) {
        return (
            <Modal isOpen title="Opciones avanzadas" onClose={onClose}>
                <div className="space-y-4">
                    <button type="button" onClick={() => setAdvancedView(false)} className="flex items-center gap-1.5 text-sm text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200 transition-colors">
                        <ChevronLeft size={15} /> Volver al detalle
                    </button>
                    {transaction.type === 'expense' && transaction.payment_source !== 'tc' && (
                        <div className="border border-secondary-100 dark:border-secondary-600 rounded-xl p-4 space-y-3">
                            <div className="flex items-center gap-2">
                                <Handshake size={15} className="text-secondary-400 dark:text-secondary-500 shrink-0" />
                                <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Préstamo</span>
                            </div>
                            {transaction.owed_item_id ? (
                                <div className="flex items-center justify-between">
                                    <p className="text-xs text-secondary-400 dark:text-secondary-500">{transaction.owed_person_name}</p>
                                    <button type="button" onClick={handleUnmarkLoan} disabled={isUnmarkingLoan}
                                        className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-600 disabled:opacity-40 transition-colors">
                                        <X size={12} />{isUnmarkingLoan ? 'Quitando...' : 'Quitar'}
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="flex gap-2">
                                        <button type="button" onClick={() => setLoanDirection('lent')}
                                            className={`flex-1 py-1.5 text-xs font-medium rounded-lg border transition-colors ${loanDirection === 'lent' ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-300 dark:border-primary-700 text-primary-700 dark:text-primary-400' : 'border-secondary-200 dark:border-secondary-600 text-secondary-500 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-700'}`}>
                                            Presté
                                        </button>
                                        <button type="button" onClick={() => setLoanDirection('borrowed')}
                                            className={`flex-1 py-1.5 text-xs font-medium rounded-lg border transition-colors ${loanDirection === 'borrowed' ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-300 dark:border-primary-700 text-primary-700 dark:text-primary-400' : 'border-secondary-200 dark:border-secondary-600 text-secondary-500 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-700'}`}>
                                            Pagué un préstamo
                                        </button>
                                    </div>
                                    <div className="flex gap-2">
                                        <input type="text" placeholder="Nombre de la persona" value={loanName} onChange={e => setLoanName(e.target.value)}
                                            className="flex-1 px-3 py-2 text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white" />
                                        <button type="button" onClick={handleMarkAsLoan} disabled={!loanName.trim() || isMarkingLoan}
                                            className="px-3 py-2 text-xs font-medium bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                                            {isMarkingLoan ? 'Guardando...' : 'Marcar'}
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                    {transaction.type === 'expense' && (
                        <ReimbursementsSection expenseId={transaction.id} expenseValue={transaction.value} />
                    )}
                    {transaction.type === 'expense' && !transaction.owed_item_id && (
                        <OwedLinkSection transactionId={transaction.id} owedItems={owedItems} />
                    )}
                    {transaction.type === 'income' && pendingLentItems.length > 0 && (
                        <div className="border border-secondary-100 dark:border-secondary-600 rounded-xl p-4 space-y-3">
                            <div className="flex items-center gap-2">
                                <Handshake size={15} className="text-secondary-400 dark:text-secondary-500 shrink-0" />
                                <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Cobro de préstamo</span>
                            </div>
                            {transaction.owed_item_id ? (
                                <div className="flex items-center justify-between">
                                    <p className="text-xs text-secondary-400 dark:text-secondary-500">{transaction.owed_person_name}</p>
                                    <button type="button" onClick={handleUnmarkLoan} disabled={isUnmarkingLoan}
                                        className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-600 disabled:opacity-40 transition-colors">
                                        <X size={12} />{isUnmarkingLoan ? 'Quitando...' : 'Desvincular'}
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <select value={selectedOwedItemId} onChange={e => setSelectedOwedItemId(e.target.value)}
                                        className="w-full px-3 py-2 text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200">
                                        <option value="">Seleccionar préstamo...</option>
                                        {pendingLentItems.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                                    </select>
                                    <button type="button" onClick={handleLinkPayment} disabled={!selectedOwedItemId || isLinkingPayment}
                                        className="w-full py-2 text-xs font-medium bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                                        {isLinkingPayment ? 'Vinculando...' : 'Vincular pago'}
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                    {transaction.type === 'income' && (
                        <IncomeReimbursementsSection incomeId={transaction.id} />
                    )}
                </div>
            </Modal>
        )
    }

    return (
        <Modal isOpen title={title} onClose={onClose}>
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">{t('common.name')}</label>
                    <input
                        type="text"
                        value={form.name}
                        onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                        className="w-full px-4 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">
                        Alias
                        <span className="ml-1.5 text-xs font-normal text-secondary-400 dark:text-secondary-500">reemplaza el nombre en todas las vistas</span>
                    </label>
                    <input
                        type="text"
                        value={form.display_name}
                        onChange={e => setForm(f => ({ ...f, display_name: e.target.value }))}
                        placeholder={form.name}
                        className="w-full px-4 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">{t('common.amount')}</label>
                    <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-400 font-medium text-lg">$</span>
                        <input
                            type="number"
                            min="0"
                            value={form.value}
                            onChange={e => setForm(f => ({ ...f, value: e.target.value }))}
                            className="w-full pl-9 pr-4 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">Fecha de registro</label>
                    <DatePicker value={form.date} onChange={v => setForm(f => ({ ...f, date: v }))} />
                </div>

                {transaction.type === 'income' && (
                    <div>
                        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">Fecha real del movimiento</label>
                        <DatePicker value={form.real_date} onChange={v => setForm(f => ({ ...f, real_date: v }))} />
                    </div>
                )}

                {transaction.type === 'expense' && (
                    <div className="border border-secondary-100 dark:border-secondary-600 rounded-xl p-4 space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Asignación</span>
                            <button type="button" onClick={() => setAssignView(assignedDebt ? 'debt' : assignedGoal ? 'goal' : 'budget')}
                                className="flex items-center gap-1.5 text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors font-medium">
                                <Link2 size={12} /> {(assignedBudget || assignedDebt || assignedGoal) ? 'Cambiar' : 'Asignar'}
                            </button>
                        </div>
                        {assignedBudget && (
                            <div className="flex items-center gap-1.5">
                                <Wallet size={12} className="text-secondary-400 shrink-0" />
                                <span className="text-xs text-secondary-600 dark:text-secondary-300 truncate">{assignedBudget.name}</span>
                            </div>
                        )}
                        {assignedDebt && (
                            <div className="flex items-center gap-1.5">
                                <CreditCard size={12} className="text-secondary-400 shrink-0" />
                                <span className="text-xs text-secondary-600 dark:text-secondary-300 truncate">{assignedDebt.name}</span>
                            </div>
                        )}
                        {assignedGoal && (
                            <div className="flex items-center gap-1.5">
                                <Target size={12} className="text-secondary-400 shrink-0" />
                                <span className="text-xs text-secondary-600 dark:text-secondary-300 truncate">{assignedGoal.title}</span>
                            </div>
                        )}
                        {!assignedBudget && !assignedDebt && !assignedGoal && (
                            <p className="text-xs text-secondary-400 dark:text-secondary-500">Sin asignar</p>
                        )}
                    </div>
                )}

                {transaction.linked_cobro_name && (
                    <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800">
                        <Landmark size={13} className="text-blue-500 dark:text-blue-400 shrink-0" />
                        <span className="text-xs font-medium text-blue-600 dark:text-blue-400">Cobro: {transaction.linked_cobro_name}</span>
                    </div>
                )}

                {transaction.type === 'income' && suggestedCobros.slice(0, 2).map(o => (
                    <div key={o.id} className="flex items-center gap-2 px-3 py-2.5 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800">
                        <Landmark size={13} className="text-blue-500 dark:text-blue-400 shrink-0" />
                        <button
                            type="button"
                            onClick={() => { setAdvancedView(true); setSelectedOwedItemId(o.id) }}
                            className="flex-1 text-xs text-blue-600 dark:text-blue-400 text-left hover:underline"
                        >
                            ¿Paga el cobro "{o.name}" ({formatCurrency(o.amount)})?
                        </button>
                        <button
                            type="button"
                            onClick={() => setDismissedSuggestions(d => [...d, o.id])}
                            className="text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors shrink-0"
                        >
                            <X size={12} />
                        </button>
                    </div>
                ))}

                <div>
                    <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">Notas</label>
                    <textarea
                        value={form.notes}
                        onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                        placeholder="Agrega notas opcionales..."
                        rows={3}
                        className="w-full px-4 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm bg-white dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200 resize-none"
                    />
                </div>

                {(transaction.type === 'expense' || transaction.type === 'income') && (
                    <button type="button" onClick={() => setAdvancedView(true)}
                        className="w-full flex items-center justify-between px-4 py-2.5 border border-secondary-100 dark:border-secondary-700 rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-colors text-sm text-secondary-600 dark:text-secondary-300">
                        <div className="flex items-center gap-2">
                            <Handshake size={15} className="text-secondary-400" />
                            <span>
                                {transaction.owed_item_id
                                    ? `Préstamo · ${transaction.owed_person_name}`
                                    : 'Préstamos y reembolsos'}
                            </span>
                        </div>
                        <span className="text-xs text-secondary-400">Opciones avanzadas →</span>
                    </button>
                )}

                {transaction.type === 'income' && (
                    <div className="border border-secondary-100 dark:border-secondary-600 rounded-xl p-4 space-y-3">
                        <div className="flex items-center gap-2">
                            <MapPin size={15} className="text-secondary-400 dark:text-secondary-500 shrink-0" />
                            <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Salida asociada</span>
                        </div>

                        {localEventId ? (
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-medium text-violet-600 dark:text-violet-400">{localEventName}</p>
                                <button
                                    type="button"
                                    onClick={handleUnlinkFromEvent}
                                    disabled={outingLoading}
                                    className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-600 disabled:opacity-40 transition-colors"
                                >
                                    <X size={12} />
                                    {outingLoading ? 'Quitando...' : 'Desvincular'}
                                </button>
                            </div>
                        ) : !showOutingPicker ? (
                            <button
                                type="button"
                                onClick={() => setShowOutingPicker(true)}
                                className="flex items-center gap-1.5 text-xs text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 transition-colors"
                            >
                                <Plus size={12} />
                                Vincular a salida
                            </button>
                        ) : (
                            <div className="space-y-2">
                                {events.length === 0 ? (
                                    <p className="text-xs text-secondary-400 dark:text-secondary-500 text-center py-1">Sin salidas disponibles</p>
                                ) : (
                                    <div className="flex flex-wrap gap-1.5">
                                        {events.map(e => (
                                            <button
                                                key={e.id}
                                                type="button"
                                                disabled={outingLoading}
                                                onClick={() => handleLinkToEvent(e.id, e.name)}
                                                className="text-xs px-2.5 py-1 rounded-full border border-secondary-200 dark:border-secondary-600 bg-white dark:bg-secondary-800 text-secondary-700 dark:text-secondary-200 hover:border-violet-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors disabled:opacity-50"
                                            >
                                                {e.name}
                                            </button>
                                        ))}
                                    </div>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setShowOutingPicker(false)}
                                    className="text-xs text-secondary-400 hover:text-secondary-600 transition-colors"
                                >
                                    Cancelar
                                </button>
                            </div>
                        )}
                    </div>
                )}

                <div className="flex gap-3 pt-1">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 py-2.5 border border-secondary-200 dark:border-secondary-600 text-secondary-700 dark:text-secondary-200 font-medium rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-sm"
                    >
                        {t('common.cancel')}
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={!isValid || isLoading || isDeleting}
                        className="flex-1 py-2.5 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 active:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm"
                    >
                        {isLoading ? t('common.saving') : t('common.saveChanges')}
                    </button>
                </div>

                <div className="border-t border-secondary-100 dark:border-secondary-700 pt-3">
                    {!confirmDelete ? (
                        <div className="flex items-center justify-between">
                            <button
                                type="button"
                                onClick={() => setConfirmDelete(true)}
                                disabled={isLoading || isDeleting}
                                className="flex items-center gap-2 text-sm text-red-400 hover:text-red-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                <Trash2 size={14} />
                                Eliminar transacción
                            </button>
                            {transaction.type === 'expense' && (
                                <button
                                    type="button"
                                    onClick={() => setShowSplit(true)}
                                    disabled={isLoading || isDeleting}
                                    className="flex items-center gap-1.5 text-sm text-secondary-400 dark:text-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <Scissors size={14} />
                                    Dividir
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-secondary-500 dark:text-secondary-400">¿Estás seguro?</span>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setConfirmDelete(false)}
                                    className="px-3 py-1.5 text-xs text-secondary-600 dark:text-secondary-300 border border-secondary-200 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="button"
                                    onClick={handleDelete}
                                    disabled={isDeleting}
                                    className="px-3 py-1.5 text-xs text-white bg-red-500 rounded-lg hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                    {isDeleting ? 'Eliminando...' : 'Sí, eliminar'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {showSplit && (
                <SplitTransactionModal
                    transaction={transaction}
                    budgets={[...activeBudgets, ...archivedBudgets]}
                    debts={debts}
                    goals={activeGoals}
                    onSuccess={() => { onSuccess(); onClose() }}
                    onClose={() => setShowSplit(false)}
                />
            )}
        </Modal>
    )
}

export default TransactionDetailModal
