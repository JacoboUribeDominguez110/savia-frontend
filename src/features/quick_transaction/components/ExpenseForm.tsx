import { useRef, useEffect } from 'react'
import { ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { useTransactionForm } from '../hooks/useTransactionForm'

interface ExpenseFormProps {
    onSuccess: () => void
}

const ExpenseForm = ({ onSuccess }: ExpenseFormProps) => {
    const { t } = useTranslation()
    const { form, setForm, showAdvanced, toggleAdvanced, isLoading, isValid, handleSubmit, budgets } =
        useTransactionForm('expense', { onSuccess })

    const amountRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        amountRef.current?.focus()
    }, [])

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">{t('common.amount')}</label>
                <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-400 font-medium text-lg">$</span>
                    <input
                        ref={amountRef}
                        type="number"
                        min="0"
                        value={form.amount}
                        onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                        onKeyDown={e => e.key === 'Enter' && isValid && handleSubmit()}
                        placeholder="0"
                        className="w-full pl-9 pr-4 py-3 text-xl font-semibold border border-secondary-200 dark:border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">{t('common.name')}</label>
                <input
                    type="text"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    onKeyDown={e => e.key === 'Enter' && isValid && handleSubmit()}
                    placeholder="ej. Almuerzo"
                    className="w-full px-4 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white"
                />
            </div>

            <button
                type="button"
                onClick={toggleAdvanced}
                className="flex items-center gap-1.5 text-xs text-secondary-400 hover:text-secondary-600 transition-colors"
            >
                <ChevronDown
                    size={13}
                    className={`transition-transform duration-200 ${showAdvanced ? 'rotate-180' : ''}`}
                />
                Opciones avanzadas
            </button>

            {showAdvanced && (
                <div className="space-y-4 pt-1">
                    <div>
                        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">{t('nav.expenses')}</label>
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

                    <div>
                        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">{t('common.date')}</label>
                        <input
                            type="date"
                            value={form.date}
                            onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                            className="w-full px-4 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm bg-white dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200"
                        />
                    </div>
                </div>
            )}

            <button
                onClick={handleSubmit}
                disabled={!isValid || isLoading}
                className="mt-2 w-full py-3 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 active:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
                {isLoading ? 'Guardando...' : 'Registrar gasto'}
            </button>
        </div>
    )
}

export default ExpenseForm
