import { useState } from 'react'
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { useDebts } from '../hooks/useDebts'
import type { Debt, OwedItem, DrawerMode } from '../types/debts.types'

import DebtHero from './DebtHero'
import DebtList from './DebtList'
import DebtSidebar from './DebtSidebar'
import DebtInsights from './DebtInsights'
import DebtDrawer from './DebtDrawer'
import DebtHistoryView from './DebtHistoryView'

const Debts = () => {
    const { t } = useTranslation()
    const {
        debts, owedItems, archivedOwedItems, archivedDebts,
        addDebt, updateDebt, removeDebt,
        addOwedItem, updateOwedItem, removeOwedItem, markOwedPaid,
        archiveOwedItem, unarchiveOwedItem, loadArchivedOwed,
        archiveDebt, unarchiveDebt, loadArchivedDebts,
        totalDebt, totalOwed, netBalance, monthlyPaymentTotal,
    } = useDebts()

    const [activeTab, setActiveTab] = useState<'debts' | 'owed'>('debts')
    const [drawer, setDrawer] = useState<DrawerMode>({ open: false })
    const [showArchivedOwed, setShowArchivedOwed] = useState(false)
    const [showArchivedDebts, setShowArchivedDebts] = useState(false)
    const [showHistory, setShowHistory] = useState(false)

    const closeDrawer = () => setDrawer({ open: false })

    const handleSaveDebt = (data: Omit<Debt, 'id'>) => {
        if (drawer.open && drawer.type === 'debt' && drawer.mode === 'edit') {
            updateDebt(drawer.debt.id, data)
        } else {
            addDebt(data)
        }
        closeDrawer()
    }

    const handleSaveOwed = (data: Omit<OwedItem, 'id'>) => {
        if (drawer.open && drawer.type === 'owed' && drawer.mode === 'edit') {
            updateOwedItem(drawer.item.id, data)
        } else {
            addOwedItem(data)
        }
        closeDrawer()
    }

    const handleArchiveOwed = (id: string) => { archiveOwedItem(id) }
    const handleUnarchiveOwed = (id: string) => { unarchiveOwedItem(id) }
    const toggleArchivedOwed = () => {
        if (!showArchivedOwed) loadArchivedOwed()
        setShowArchivedOwed(prev => !prev)
    }

    const handleArchiveDebt = (id: string) => { archiveDebt(id) }
    const handleUnarchiveDebt = (id: string) => { unarchiveDebt(id) }
    const toggleArchivedDebts = () => {
        if (!showArchivedDebts) loadArchivedDebts()
        setShowArchivedDebts(prev => !prev)
    }

    return (
        <div className="flex flex-col gap-8">
            {/* Page header */}
            <div>
                <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">{t('debts.title')}</h1>
                <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-0.5">{t('debts.subtitle')}</p>
            </div>

            {/* Hero */}
            <DebtHero
                totalDebt={totalDebt}
                totalOwed={totalOwed}
                netBalance={netBalance}
                monthlyPaymentTotal={monthlyPaymentTotal}
                debtCount={debts.length}
                owedCount={owedItems.filter(o => o.status === 'pending' && o.direction !== 'borrowed').length}
            />

            {/* Main grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <DebtList
                        debts={debts}
                        owedItems={owedItems}
                        activeTab={activeTab}
                        onTabChange={setActiveTab}
                        onOpenAddDebt={() => setDrawer({ open: true, type: 'debt', mode: 'add' })}
                        onOpenAddOwed={() => setDrawer({ open: true, type: 'owed', mode: 'add', defaultDirection: 'lent' })}
                        onOpenAddBorrowed={() => setDrawer({ open: true, type: 'owed', mode: 'add', defaultDirection: 'borrowed' })}
                        onEditDebt={debt => setDrawer({ open: true, type: 'debt', mode: 'edit', debt })}
                        onDeleteDebt={removeDebt}
                        onArchiveDebt={handleArchiveDebt}
                        onEditOwed={item => setDrawer({ open: true, type: 'owed', mode: 'edit', item })}
                        onDeleteOwed={removeOwedItem}
                        onMarkOwedPaid={markOwedPaid}
                        onArchiveOwed={handleArchiveOwed}
                    />

                    {/* Archived debts section */}
                    <div className="mt-4">
                        <button
                            onClick={toggleArchivedDebts}
                            className="flex items-center gap-2 text-sm text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200 transition-colors"
                        >
                            {showArchivedDebts ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                            Deudas archivadas
                            {archivedDebts.length > 0 && (
                                <span className="text-xs bg-secondary-100 dark:bg-secondary-700 px-1.5 py-0.5 rounded-full">{archivedDebts.length}</span>
                            )}
                        </button>

                        {showArchivedDebts && (
                            <div className="mt-3 space-y-2">
                                {archivedDebts.length === 0 && (
                                    <p className="text-xs text-secondary-400 dark:text-secondary-500 text-center py-4">No hay deudas archivadas</p>
                                )}
                                {archivedDebts.map(debt => (
                                    <div key={debt.id} className="flex items-center justify-between p-3 bg-secondary-50 dark:bg-secondary-800 rounded-xl border border-secondary-100 dark:border-secondary-700 opacity-70">
                                        <div>
                                            <p className="text-sm font-medium text-secondary-700 dark:text-secondary-300">{debt.name}</p>
                                            <p className="text-xs text-secondary-400 dark:text-secondary-500">{debt.creditor_name} · Archivada</p>
                                        </div>
                                        <button
                                            onClick={() => handleUnarchiveDebt(debt.id)}
                                            className="flex items-center gap-1 text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
                                        >
                                            <RotateCcw size={12} /> Restaurar
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Archived owed items section */}
                    <div className="mt-4">
                        <button
                            onClick={toggleArchivedOwed}
                            className="flex items-center gap-2 text-sm text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200 transition-colors"
                        >
                            {showArchivedOwed ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                            Ver registros archivados
                            {archivedOwedItems.length > 0 && (
                                <span className="text-xs bg-secondary-100 dark:bg-secondary-700 px-1.5 py-0.5 rounded-full">{archivedOwedItems.length}</span>
                            )}
                        </button>

                        {showArchivedOwed && (
                            <div className="mt-3 space-y-2">
                                {archivedOwedItems.length === 0 && (
                                    <p className="text-xs text-secondary-400 dark:text-secondary-500 text-center py-4">No hay registros archivados</p>
                                )}
                                {archivedOwedItems.map(item => (
                                    <div key={item.id} className="flex items-center justify-between p-3 bg-secondary-50 dark:bg-secondary-800 rounded-xl border border-secondary-100 dark:border-secondary-700 opacity-70">
                                        <div>
                                            <p className="text-sm font-medium text-secondary-700 dark:text-secondary-300">{item.name}</p>
                                            <p className="text-xs text-secondary-400 dark:text-secondary-500">{item.direction === 'lent' ? 'Presté' : 'Me prestaron'} · Archivado</p>
                                        </div>
                                        <button
                                            onClick={() => handleUnarchiveOwed(item.id)}
                                            className="flex items-center gap-1 text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
                                        >
                                            <RotateCcw size={12} /> Restaurar
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
                <div className="lg:col-span-1">
                    <DebtSidebar
                        debts={debts}
                        owedItems={owedItems}
                        monthlyPaymentTotal={monthlyPaymentTotal}
                    />
                </div>
            </div>

            {/* Insights */}
            <DebtInsights debts={debts} monthlyPaymentTotal={monthlyPaymentTotal} />

            {/* Drawer */}
            <DebtDrawer
                drawer={drawer}
                onClose={closeDrawer}
                onSaveDebt={handleSaveDebt}
                onSaveOwed={handleSaveOwed}
            />

            {/* Histórico de pagos por mes */}
            <div>
                <button
                    onClick={() => setShowHistory(prev => !prev)}
                    className="flex items-center gap-2 text-sm text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200 transition-colors"
                >
                    {showHistory ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    Histórico de pagos por mes
                </button>
                {showHistory && (
                    <div className="mt-3">
                        <DebtHistoryView />
                    </div>
                )}
            </div>
        </div>
    )
}

export default Debts
