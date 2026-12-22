import { useState } from 'react'
import { Trash2, Handshake, X, ArrowDownLeft, Plus, Loader2, Scissors, MapPin } from 'lucide-react'
import DatePicker from '../../../components/shared/DatePicker'
import { useTranslation } from 'react-i18next'

import Modal from '../../../components/shared/modal/Modal'
import { useTransactionDetail } from '../hooks/useTransactionDetail'
import { useEvents } from '../../events/hooks/useEvents'
import { addTransactionToEvent, removeTransactionFromEvent } from '../../events/api/events.api'
import { useReimbursements } from '../hooks/useReimbursements'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import SplitTransactionModal from './SplitTransactionModal'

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
                            onClick={() => setShowPicker(true)}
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
                            ) : linkableIncomes.length === 0 ? (
                                <p className="text-xs text-secondary-400 dark:text-secondary-500 text-center py-1">Sin ingresos disponibles</p>
                            ) : (
                                <div className="max-h-40 overflow-y-auto space-y-1 pr-0.5">
                                    {linkableIncomes.map(income => (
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
    const {
        form, setForm, isLoading, isDeleting, isValid, handleSubmit, handleDelete, activeBudgets, archivedBudgets, debts, activeGoals, owedItems,
        loanName, setLoanName, loanDirection, setLoanDirection,
        isMarkingLoan, isUnmarkingLoan, handleMarkAsLoan, handleUnmarkLoan,
        selectedOwedItemId, setSelectedOwedItemId, markPaidOnLink, setMarkPaidOnLink,
        isLinkingPayment, handleLinkPayment,
    } = useTransactionDetail(transaction, {
        onSuccess: () => { onSuccess(); onClose() },
    })

    const pendingLentItems = owedItems.filter(o => o.status === 'pending' && o.direction === 'lent')

    const [confirmDelete, setConfirmDelete] = useState(false)
    const [showSplit, setShowSplit] = useState(false)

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
                    <>
                        <div>
                            <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">Presupuesto</label>
                            <select
                                value={form.budget_id}
                                onChange={e => setForm(f => ({ ...f, budget_id: e.target.value }))}
                                className="w-full px-4 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm bg-white dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200"
                            >
                                <option value="">Sin presupuesto</option>
                                {activeBudgets.map(budget => (
                                    <option key={`${budget.type}-${budget.id}`} value={budget.id}>
                                        {budget.name} ({budget.type})
                                    </option>
                                ))}
                                {archivedBudgets.length > 0 && (
                                    <optgroup label="Anteriores">
                                        {archivedBudgets.map(budget => (
                                            <option key={`archived-${budget.id}`} value={budget.id}>
                                                {budget.name} ({budget.type})
                                            </option>
                                        ))}
                                    </optgroup>
                                )}
                            </select>
                        </div>
                        {debts.length > 0 && (
                            <div>
                                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">Deuda asociada</label>
                                <select
                                    value={form.debt_id}
                                    onChange={e => setForm(f => ({ ...f, debt_id: e.target.value }))}
                                    className="w-full px-4 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm bg-white dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200"
                                >
                                    <option value="">Sin deuda</option>
                                    {debts.map(debt => (
                                        <option key={debt.id} value={debt.id}>
                                            {debt.name} ({debt.creditor_name})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                        {activeGoals.length > 0 && (
                            <div>
                                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">Objetivo asociado</label>
                                <select
                                    value={form.goal_id}
                                    onChange={e => setForm(f => ({ ...f, goal_id: e.target.value }))}
                                    className="w-full px-4 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm bg-white dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200"
                                >
                                    <option value="">Sin objetivo</option>
                                    {activeGoals.map(goal => (
                                        <option key={goal.id} value={goal.id}>
                                            {goal.title}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </>
                )}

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

                {transaction.type === 'expense' && transaction.payment_source !== 'tc' && (
                    <div className="border border-secondary-100 dark:border-secondary-600 rounded-xl p-4 space-y-3">
                        <div className="flex items-center gap-2">
                            <Handshake size={15} className="text-secondary-400 dark:text-secondary-500 shrink-0" />
                            <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Préstamo</span>
                        </div>

                        {transaction.owed_item_id ? (
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-xs text-secondary-400 dark:text-secondary-500">
                                        {transaction.owed_person_name}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleUnmarkLoan}
                                    disabled={isUnmarkingLoan}
                                    className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-600 disabled:opacity-40 transition-colors"
                                >
                                    <X size={12} />
                                    {isUnmarkingLoan ? 'Quitando...' : 'Quitar'}
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setLoanDirection('lent')}
                                        className={`flex-1 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                                            loanDirection === 'lent'
                                                ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-300 dark:border-primary-700 text-primary-700 dark:text-primary-400'
                                                : 'border-secondary-200 dark:border-secondary-600 text-secondary-500 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-700'
                                        }`}
                                    >
                                        Presté
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setLoanDirection('borrowed')}
                                        className={`flex-1 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                                            loanDirection === 'borrowed'
                                                ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-300 dark:border-primary-700 text-primary-700 dark:text-primary-400'
                                                : 'border-secondary-200 dark:border-secondary-600 text-secondary-500 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-700'
                                        }`}
                                    >
                                        Pagué un préstamo
                                    </button>
                                </div>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="Nombre de la persona"
                                        value={loanName}
                                        onChange={e => setLoanName(e.target.value)}
                                        className="flex-1 px-3 py-2 text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleMarkAsLoan}
                                        disabled={!loanName.trim() || isMarkingLoan}
                                        className="px-3 py-2 text-xs font-medium bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                    >
                                        {isMarkingLoan ? 'Guardando...' : 'Marcar'}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                )}

                {transaction.type === 'expense' && (
                    <ReimbursementsSection
                        expenseId={transaction.id}
                        expenseValue={transaction.value}
                    />
                )}

                {transaction.type === 'income' && pendingLentItems.length > 0 && (
                    <div className="border border-secondary-100 dark:border-secondary-600 rounded-xl p-4 space-y-3">
                        <div className="flex items-center gap-2">
                            <Handshake size={15} className="text-secondary-400 dark:text-secondary-500 shrink-0" />
                            <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Cobro de préstamo</span>
                        </div>

                        {transaction.owed_item_id ? (
                            <div className="flex items-center justify-between">
                                <p className="text-xs text-secondary-400 dark:text-secondary-500">
                                    {transaction.owed_person_name}
                                </p>
                                <button
                                    type="button"
                                    onClick={handleUnmarkLoan}
                                    disabled={isUnmarkingLoan}
                                    className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-600 disabled:opacity-40 transition-colors"
                                >
                                    <X size={12} />
                                    {isUnmarkingLoan ? 'Quitando...' : 'Desvincular'}
                                </button>
                            </div>
                        ) : (
                            <>
                                <select
                                    value={selectedOwedItemId}
                                    onChange={e => setSelectedOwedItemId(e.target.value)}
                                    className="w-full px-3 py-2 text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200"
                                >
                                    <option value="">Seleccionar préstamo...</option>
                                    {pendingLentItems.map(o => (
                                        <option key={o.id} value={o.id}>{o.name}</option>
                                    ))}
                                </select>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={markPaidOnLink}
                                        onChange={e => setMarkPaidOnLink(e.target.checked)}
                                        className="w-3.5 h-3.5 rounded accent-primary-500"
                                    />
                                    <span className="text-xs text-secondary-500 dark:text-secondary-400">Marcar deuda como pagada</span>
                                </label>
                                <button
                                    type="button"
                                    onClick={handleLinkPayment}
                                    disabled={!selectedOwedItemId || isLinkingPayment}
                                    className="w-full py-2 text-xs font-medium bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                    {isLinkingPayment ? 'Vinculando...' : 'Vincular pago'}
                                </button>
                            </>
                        )}
                    </div>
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
