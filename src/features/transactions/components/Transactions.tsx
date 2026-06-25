import { useMemo, useState } from 'react'
import { LayoutList, BarChart2, Calendar, Upload } from 'lucide-react'

import TransactionsSummary from './TransactionsSummary'
import TransactionsList from './TransactionsList'
import TransactionDetailModal from './TransactionDetailModal'
import BulkImportModal from './BulkImportModal'
import SpendingAnalysis from './spending_analysis/SpendingAnalysis'

import { useTransactions } from '../hooks/useTransactions'

import type { Transaction, TransactionPeriod } from '../types/transactions.types'
import { PERIOD_OPTIONS } from '../types/transactions.types'

type Tab = 'transactions' | 'analysis'

const TABS: { id: Tab; label: string; icon: typeof LayoutList }[] = [
    { id: 'transactions', label: 'Transacciones', icon: LayoutList },
    { id: 'analysis', label: 'Análisis', icon: BarChart2 },
]

const Transactions = () => {
    const [activeTab, setActiveTab] = useState<Tab>('transactions')
    const [period, setPeriod] = useState<TransactionPeriod>('this_month')
    const [selected, setSelected] = useState<Transaction | null>(null)
    const [showImport, setShowImport] = useState(false)

    const { transactions, isLoading, error, refetch } = useTransactions(period)

    const { income, totalExpenses } = useMemo(() => ({
        income: transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.value, 0),
        totalExpenses: transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.value, 0),
    }), [transactions])

    return (
        <div>
            <div className="flex items-start justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-secondary-900">Transacciones</h1>
                    <p className="text-sm text-secondary-500 mt-1">Resumen de ingresos, gastos y flujo de dinero</p>
                </div>
                <button
                    type="button"
                    onClick={() => setShowImport(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white text-sm font-medium rounded-xl hover:bg-primary-600 active:bg-primary-700 transition-colors"
                >
                    <Upload size={15} />
                    Importar
                </button>
            </div>

            <div className="flex items-center justify-between mb-6">
                <div className="flex gap-1 bg-secondary-100 p-1 rounded-xl w-fit">
                    {TABS.map(tab => {
                        const Icon = tab.icon
                        const isActive = activeTab === tab.id
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isActive
                                    ? 'bg-white text-secondary-900 shadow-sm'
                                    : 'text-secondary-500 hover:text-secondary-700'
                                    }`}
                            >
                                <Icon size={15} />
                                {tab.label}
                            </button>
                        )
                    })}
                </div>

                {activeTab === 'transactions' && (
                    <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-secondary-400" />
                        <select
                            value={period}
                            onChange={e => setPeriod(e.target.value as TransactionPeriod)}
                            className="text-sm border border-secondary-200 rounded-lg px-3 py-1.5 bg-white text-secondary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent cursor-pointer"
                        >
                            {PERIOD_OPTIONS.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            {activeTab === 'transactions' ? (
                <>
                    <TransactionsSummary income={income} expenses={totalExpenses} />
                    <TransactionsList
                        transactions={transactions}
                        isLoading={isLoading}
                        error={error}
                        onTransactionClick={setSelected}
                    />
                </>
            ) : (
                <SpendingAnalysis />
            )}

            <TransactionDetailModal
                transaction={selected}
                onClose={() => setSelected(null)}
                onSuccess={refetch}
            />

            {showImport && (
                <BulkImportModal
                    onClose={() => setShowImport(false)}
                    onSuccess={refetch}
                />
            )}
        </div>
    )
}

export default Transactions
