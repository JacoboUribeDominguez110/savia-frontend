import { Plus } from 'lucide-react'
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
    onEditDebt: (debt: Debt) => void
    onDeleteDebt: (id: string) => void
    onEditOwed: (item: OwedItem) => void
    onDeleteOwed: (id: string) => void
    onMarkOwedPaid: (id: string) => void
}

const DebtList = ({
    debts, owedItems, activeTab, onTabChange,
    onOpenAddDebt, onOpenAddOwed,
    onEditDebt, onDeleteDebt,
    onEditOwed, onDeleteOwed, onMarkOwedPaid,
}: DebtListProps) => {
    const tabs = [
        { key: 'debts' as const, label: 'Mis deudas', count: debts.length },
        { key: 'owed' as const, label: 'Me deben', count: owedItems.filter(o => o.status === 'pending').length },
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
                            <p className="text-sm text-secondary-400 text-center py-8">No tienes deudas registradas</p>
                        )}
                        {debts.map(debt => (
                            <DebtCard
                                key={debt.id}
                                debt={debt}
                                onEdit={onEditDebt}
                                onDelete={onDeleteDebt}
                            />
                        ))}
                        <button
                            onClick={onOpenAddDebt}
                            className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium text-secondary-500 border border-dashed border-secondary-300 hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50 transition-colors mt-1"
                        >
                            <Plus size={14} /> Nueva deuda
                        </button>
                    </>
                )}

                {activeTab === 'owed' && (
                    <>
                        {owedItems.length === 0 && (
                            <p className="text-sm text-secondary-400 text-center py-8">Nadie te debe dinero</p>
                        )}
                        {owedItems.map(item => (
                            <OwedCard
                                key={item.id}
                                item={item}
                                onEdit={onEditOwed}
                                onDelete={onDeleteOwed}
                                onMarkPaid={onMarkOwedPaid}
                            />
                        ))}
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
