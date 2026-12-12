import { useState } from 'react'
import { Trash2, Handshake, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import Modal from '../../../components/shared/modal/Modal'
import { useTransactionDetail } from '../hooks/useTransactionDetail'

import type { Transaction } from '../types/transactions.types'

interface TransactionDetailModalProps {
    transaction: Transaction | null
    onClose: () => void
    onSuccess: () => void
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
        form, setForm, isLoading, isDeleting, isValid, handleSubmit, handleDelete, budgets, debts, owedItems,
        loanName, setLoanName, loanDirection, setLoanDirection,
        isMarkingLoan, isUnmarkingLoan, handleMarkAsLoan, handleUnmarkLoan,
        selectedOwedItemId, setSelectedOwedItemId, markPaidOnLink, setMarkPaidOnLink,
        isLinkingPayment, handleLinkPayment,
    } = useTransactionDetail(transaction, {
        onSuccess: () => { onSuccess(); onClose() },
    })

    const pendingLentItems = owedItems.filter(o => o.status === 'pending' && o.direction === 'lent')

    const [confirmDelete, setConfirmDelete] = useState(false)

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
                    <input
                        type="date"
                        value={form.date}
                        onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                        className="w-full px-4 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm bg-white dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200"
                    />
                </div>

                {transaction.type === 'income' && (
                    <div>
                        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">Fecha real del movimiento</label>
                        <input
                            type="date"
                            value={form.real_date}
                            onChange={e => setForm(f => ({ ...f, real_date: e.target.value }))}
                            className="w-full px-4 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm bg-white dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200"
                        />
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
                                {budgets.map(budget => (
                                    <option key={`${budget.type}-${budget.id}`} value={budget.id}>
                                        {budget.name} ({budget.type})
                                    </option>
                                ))}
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

                {transaction.type === 'expense' && (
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
                                        Le presté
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
                                        Me prestaron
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
                        <button
                            type="button"
                            onClick={() => setConfirmDelete(true)}
                            disabled={isLoading || isDeleting}
                            className="flex items-center gap-2 text-sm text-red-400 hover:text-red-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <Trash2 size={14} />
                            Eliminar transacción
                        </button>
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
        </Modal>
    )
}

export default TransactionDetailModal
