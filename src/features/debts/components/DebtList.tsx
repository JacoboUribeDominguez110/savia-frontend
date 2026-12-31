import { useState, useEffect } from 'react'
import { Plus, Archive, ChevronDown, ChevronUp, UserCheck } from 'lucide-react'
import type { Debt, OwedItem } from '../types/debts.types'
import { formatCOP, getInitials } from '../helpers/debts.helpers'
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
    onViewOwedDetail: (item: OwedItem) => void
    onBalanceAdjust?: (id: string, value: number) => void
}

interface PersonGroup {
    key: string
    displayName: string
    linked_user_id?: string | null
    linked_user_name?: string | null
    items: OwedItem[]
    totalPending: number
    hasOverdue: boolean
}

function buildPersonGroups(lentItems: OwedItem[]): PersonGroup[] {
    const map = new Map<string, PersonGroup>()
    for (const item of lentItems) {
        const key = item.linked_user_id ?? item.name.toLowerCase().trim()
        const existing = map.get(key)
        const isOverdue = item.status !== 'paid' && !!item.expected_payment_date && new Date(item.expected_payment_date) < new Date()
        if (existing) {
            existing.items.push(item)
            if (item.status === 'pending') existing.totalPending += item.amount
            if (isOverdue) existing.hasOverdue = true
        } else {
            map.set(key, {
                key,
                displayName: item.name,
                linked_user_id: item.linked_user_id,
                linked_user_name: item.linked_user_name,
                items: [item],
                totalPending: item.status === 'pending' ? item.amount : 0,
                hasOverdue: isOverdue,
            })
        }
    }
    return Array.from(map.values())
}

const DebtList = ({
    debts, owedItems, activeTab, onTabChange,
    onOpenAddDebt, onOpenAddOwed, onOpenAddBorrowed,
    onEditDebt, onDeleteDebt, onArchiveDebt,
    onEditOwed, onDeleteOwed, onMarkOwedPaid, onArchiveOwed,
    onBatchArchiveResolved, onViewOwedDetail, onBalanceAdjust,
}: DebtListProps) => {
    const lentItems = owedItems.filter(o => o.direction !== 'borrowed')
    const borrowedItems = owedItems.filter(o => o.direction === 'borrowed')
    const personGroups = buildPersonGroups(lentItems)

    const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())

    useEffect(() => {
        setExpandedGroups(prev => {
            const next = new Set(prev)
            personGroups.forEach(g => { if (g.items.length === 1) next.add(g.key) })
            return next
        })
    }, [owedItems])

    const toggleGroup = (key: string) =>
        setExpandedGroups(prev => {
            const next = new Set(prev)
            next.has(key) ? next.delete(key) : next.add(key)
            return next
        })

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
                                onBalanceAdjust={onBalanceAdjust}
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
                                onViewDetail={onViewOwedDetail}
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
                        {personGroups.length === 0 && (
                            <p className="text-sm text-secondary-400 text-center py-8">Nadie te debe dinero</p>
                        )}

                        {personGroups.map((group, idx) => {
                            const isExpanded = expandedGroups.has(group.key)
                            const isSingle = group.items.length === 1

                            // Net balance for Savia-linked users (IDEA-124)
                            const borrowedFromPerson = group.linked_user_id
                                ? borrowedItems.filter(o => o.linked_user_id === group.linked_user_id && o.status === 'pending')
                                : []
                            const totalBorrowed = borrowedFromPerson.reduce((s, o) => s + o.amount, 0)
                            const net = group.totalPending - totalBorrowed
                            const hasNet = !!group.linked_user_id

                            return (
                                <div key={group.key}>
                                    {idx > 0 && <div className="border-t border-secondary-100 dark:border-secondary-700 my-1" />}

                                    <div className={`rounded-xl border overflow-hidden ${
                                        group.hasOverdue
                                            ? 'border-red-200 dark:border-red-800'
                                            : 'border-secondary-100 dark:border-secondary-600'
                                    } bg-white dark:bg-secondary-700`}>
                                        {/* Group header */}
                                        <button
                                            onClick={() => toggleGroup(group.key)}
                                            className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-secondary-50 dark:hover:bg-secondary-600/50 transition-colors"
                                        >
                                            <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                                                <span className="text-[11px] font-bold text-primary-700 dark:text-primary-400">
                                                    {getInitials(group.displayName)}
                                                </span>
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    <span className="text-sm font-semibold text-secondary-900 dark:text-white truncate">
                                                        {group.displayName}
                                                    </span>
                                                    {group.linked_user_name && (
                                                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 shrink-0">
                                                            <UserCheck size={9} />
                                                            {group.linked_user_name}
                                                        </span>
                                                    )}
                                                    {group.hasOverdue && (
                                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-red-100 text-red-600 shrink-0">Vencido</span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">
                                                    {group.items.length} {group.items.length === 1 ? 'registro' : 'registros'}
                                                    {hasNet && totalBorrowed > 0 && (
                                                        <span className={`ml-2 font-medium ${net > 0 ? 'text-primary-600' : net < 0 ? 'text-orange-500' : 'text-secondary-400'}`}>
                                                            · {net > 0 ? `Neto a favor: ${formatCOP(net)}` : net < 0 ? `Neto a deber: ${formatCOP(-net)}` : 'Saldado'}
                                                        </span>
                                                    )}
                                                </p>
                                            </div>

                                            <div className="text-right shrink-0 flex items-center gap-2">
                                                <span className="text-sm font-bold text-primary-600">
                                                    {formatCOP(group.totalPending)}
                                                </span>
                                                {!isSingle && (
                                                    <span className="text-secondary-400 dark:text-secondary-500">
                                                        {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                                                    </span>
                                                )}
                                            </div>
                                        </button>

                                        {/* Expanded: individual cards */}
                                        {(isExpanded || isSingle) && (
                                            <div className="px-3 pb-3 pt-1 space-y-2 border-t border-secondary-100 dark:border-secondary-600">
                                                {group.items.map(item => (
                                                    <OwedCard
                                                        key={item.id}
                                                        item={item}
                                                        onEdit={onEditOwed}
                                                        onDelete={onDeleteOwed}
                                                        onMarkPaid={onMarkOwedPaid}
                                                        onArchive={onArchiveOwed}
                                                        onViewDetail={onViewOwedDetail}
                                                    />
                                                ))}

                                                {/* IDEA-124: net summary for Savia-linked users with borrowed items */}
                                                {hasNet && borrowedFromPerson.length > 0 && (
                                                    <div className="mt-2 p-3 rounded-lg bg-secondary-50 dark:bg-secondary-800 border border-secondary-100 dark:border-secondary-700 text-xs space-y-1">
                                                        <p className="font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-2">Resumen con {group.displayName}</p>
                                                        <div className="flex justify-between">
                                                            <span className="text-secondary-500 dark:text-secondary-400">Me deben</span>
                                                            <span className="font-medium text-secondary-800 dark:text-secondary-200">{formatCOP(group.totalPending)}</span>
                                                        </div>
                                                        <div className="flex justify-between">
                                                            <span className="text-secondary-500 dark:text-secondary-400">Debo</span>
                                                            <span className="font-medium text-orange-600">{formatCOP(totalBorrowed)}</span>
                                                        </div>
                                                        <div className="flex justify-between pt-1 border-t border-secondary-200 dark:border-secondary-600">
                                                            <span className="font-semibold text-secondary-600 dark:text-secondary-300">Saldo neto</span>
                                                            <span className={`font-bold ${net > 0 ? 'text-primary-600' : net < 0 ? 'text-orange-500' : 'text-secondary-400'}`}>
                                                                {net > 0 ? formatCOP(net) : net < 0 ? `-${formatCOP(-net)}` : 'Saldado'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )
                        })}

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
