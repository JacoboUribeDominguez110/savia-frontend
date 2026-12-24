import { Plus, Archive } from 'lucide-react'
import type { Debt, OwedItem } from '../types/debts.types'
import DebtCard from './DebtCard'
import OwedCard from './OwedCard'

interface DebtListProps {
    debts: Debt[]
    owedItems: OwedItem[]
    activeTab: 'debts' | 'owed'
    onTabChange: (tab: 'debts' | 'owed') => void
    onOpenAddDebt: () => void
    onOpenAddOwed: () => void
    onOpenAddBorrowed: () => void
    onEditDebt: (debt: Debt) => void
    onDeleteDebt: (id: string) => void
    onArchiveDebt: (id: string) => void
    onEditOwed: (item: OwedItem) => void
    onDeleteOwed: (id: string) => void
    onMarkOwedPaid: (id: string) => void
    onArchiveOwed: (id: string) => void
    onBatchArchiveResolved: () => void
}

const DebtList = ({
    debts, owedItems, activeTab, onTabChange,
    onOpenAddDebt, onOpenAddOwed, onOpenAddBorrowed,
    onEditDebt, onDeleteDebt, onArchiveDebt,
    onEditOwed, onDeleteOwed, onMarkOwedPaid, onArchiveOwed,
    onBatchArchiveResolved,
}: DebtListProps) => {
    const lentItems = owedItems.filter(o => o.direction !== 'borrowed')
    const borrowedItems = owedItems.filter(o => o.direction === 'borrowed')

    const tabs = [
        { key: 'debts' as const, label: 'Mis deudas', count: debts.length },
        { key: 'owed' as const, label: 'Me deben', count: lentItems.filter(o => o.status === 'pending').length },
    ]

    return (
        <div className="bg-white dark:bg-secondary-800 rounded-2xl shadow-sm border border-secondary-100 dark:border-secondary-700 overflow-hidden">
            {/* Tab bar */}
            <div className="flex border-b border-secondary-100 dark:border-secondary-700">
                {tabs.map(tab => (
                    <button
                        key={tab.key}
                        onClick={() => onTabChange(tab.key)}
                        className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-medium transition-colors ${
                            activeTab === tab.key
                                ? 'text-primary-600 border-b-2 border-primary-500'
                                : 'text-secondary-500 hover:text-secondary-700'
                        }`}
                    >
                        {tab.label}
                        <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                            activeTab === tab.key
                                ? 'bg-primary-100 text-primary-700'
                                : 'bg-secondary-100 text-secondary-500'
                        }`}>
                            {tab.count}
                        </span>
                    </button>
                ))}
            </div>

            {/* List */}
            <div className="p-5 space-y-3">
                {activeTab === 'debts' && (
                    <>
                        {debts.length === 0 && (
                            <p className="text-sm text-secondary-400 text-center py-4">No tienes deudas formales registradas</p>
                        )}
                        {debts.map(debt => (
                            <DebtCard
                                key={debt.id}
                                debt={debt}
                                onEdit={onEditDebt}
                                onDelete={onDeleteDebt}
                                onArchive={onArchiveDebt}
                            />
                        ))}
                        <button
                            onClick={onOpenAddDebt}
                            className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium text-secondary-500 border border-dashed border-secondary-300 hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50 transition-colors mt-1"
                        >
                            <Plus size={14} /> Nueva deuda
                        </button>

                        <div className="pt-3 pb-1">
                            <p className="text-xs font-semibold text-secondary-400 dark:text-secondary-500 uppercase tracking-wide">Préstamos recibidos</p>
                        </div>
                        {borrowedItems.length === 0 && (
                            <p className="text-xs text-secondary-400 dark:text-secondary-500 text-center py-2">Sin préstamos recibidos en efectivo</p>
                        )}
                        {borrowedItems.map(item => (
                            <OwedCard
                                key={item.id}
                                item={item}
                                onEdit={onEditOwed}
                                onDelete={onDeleteOwed}
                                onMarkPaid={onMarkOwedPaid}
                                onArchive={onArchiveOwed}
                            />
                        ))}
                        <button
                            onClick={onOpenAddBorrowed}
                            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium text-secondary-500 border border-dashed border-secondary-300 hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
                        >
                            <Plus size={12} /> Registrar préstamo recibido
                        </button>
                    </>
                )}

                {activeTab === 'owed' && (
                    <>
                        {lentItems.length === 0 && (
                            <p className="text-sm text-secondary-400 text-center py-8">Nadie te debe dinero</p>
                        )}
                        {lentItems.map(item => (
                            <OwedCard
                                key={item.id}
                                item={item}
                                onEdit={onEditOwed}
                                onDelete={onDeleteOwed}
                                onMarkPaid={onMarkOwedPaid}
                                onArchive={onArchiveOwed}
                            />
                        ))}
                        {lentItems.filter(o => o.status === 'paid').length > 0 && (
                            <button
                                onClick={onBatchArchiveResolved}
                                className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium text-secondary-500 border border-dashed border-secondary-200 dark:border-secondary-600 hover:border-orange-400 hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors"
                            >
                                <Archive size={12} /> Archivar {lentItems.filter(o => o.status === 'paid').length} resueltos
                            </button>
                        )}
                        <button
                            onClick={onOpenAddOwed}
                            className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium text-secondary-500 border border-dashed border-secondary-300 hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50 transition-colors mt-1"
                        >
                            <Plus size={14} /> Agregar cobro
                        </button>
                    </>
                )}
            </div>
        </div>
    )
}

export default DebtList
