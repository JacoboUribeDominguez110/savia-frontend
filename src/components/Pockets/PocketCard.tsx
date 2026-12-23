import { useState } from 'react'
import { Wallet } from 'lucide-react'

import { type Pocket, POCKET_COLOR_CONFIG } from '../../data/pockets'
import PocketDetailModal from './PocketDetailModal'

const fmt = (n: number) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n)

interface PocketCardProps {
    pocket: Pocket
    userId: string
    onDelete: (id: string) => void
    onRename: (id: string, name: string) => void
    onAddExpense: (pocketId: string, name: string, amount: number) => void
    onRemoveExpense: (pocketId: string, expenseId: number) => void
    onRefetchPockets: () => void
}

const PocketCard = ({ pocket, userId, onDelete, onRename, onRefetchPockets }: PocketCardProps) => {
    const [isDetailOpen, setIsDetailOpen] = useState(false)
    const colors = POCKET_COLOR_CONFIG[pocket.color]
    const total = pocket.expenses.reduce((s, e) => s + e.amount, 0)
    const count = pocket.expenses.length

    return (
        <>
            <button
                onClick={() => setIsDetailOpen(true)}
                className={`w-full text-left bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 border-l-4 ${colors.border} px-5 py-4 hover:shadow-md hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-all`}
            >
                <div className="flex items-center gap-3 mb-3">
                    <div className={`p-2 rounded-lg shrink-0 ${colors.icon}`}>
                        <Wallet size={16} />
                    </div>
                    <span className="text-sm font-semibold text-secondary-900 dark:text-white truncate">{pocket.name}</span>
                </div>
                <p className={`text-2xl font-bold ${colors.text}`}>{fmt(total)}</p>
                <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1">
                    {count} ítem{count !== 1 ? 's' : ''}
                </p>
            </button>

            {isDetailOpen && (
                <PocketDetailModal
                    pocket={pocket}
                    userId={userId}
                    onClose={() => setIsDetailOpen(false)}
                    onDelete={onDelete}
                    onRename={onRename}
                    onRefetchPockets={onRefetchPockets}
                />
            )}
        </>
    )
}

export default PocketCard
