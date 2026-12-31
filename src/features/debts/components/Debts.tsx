import { useState, useMemo } from 'react'
import { ChevronDown, ChevronUp, ChevronLeft, ChevronRight, RotateCcw, HelpCircle, Link2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'

import { useDebts } from '../hooks/useDebts'
import { fetchUnlinkedTC } from '../../transactions/api/transactions.api'
import RetroactiveTCLinkModal from '../../transactions/components/RetroactiveTCLinkModal'
import type { RootState } from '../../../store'
import { useTutorial } from '../../tutorials/useTutorial'
import TutorialModal from '../../tutorials/TutorialModal'
import type { Debt, OwedItem, DrawerMode } from '../types/debts.types'

import DebtHero from './DebtHero'
import DebtList from './DebtList'
import DebtSidebar from './DebtSidebar'
import DebtInsights from './DebtInsights'
import DebtDrawer from './DebtDrawer'
import DebtHistoryView from './DebtHistoryView'
import OwedItemDetailModal from './OwedItemDetailModal'

const currentMonthYear = () => new Date().toISOString().slice(0, 7)
const prevMonthStr = (my: string) => { const [y, m] = my.split('-').map(Number); return new Date(y, m - 2, 1).toISOString().slice(0, 7) }
const nextMonthStr = (my: string) => { const [y, m] = my.split('-').map(Number); return new Date(y, m, 1).toISOString().slice(0, 7) }
const monthLabelStr = (my: string) => { const [y, m] = my.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' }) }

const Debts = () => {
    const { t } = useTranslation()
    const {
        debts, owedItems, archivedOwedItems, archivedDebts,
        addDebt, updateDebt, removeDebt,
        addOwedItem, updateOwedItem, removeOwedItem, markOwedPaid,
        archiveOwedItem, unarchiveOwedItem, loadArchivedOwed,
        adjustDebtBalance,
        batchArchiveResolved,
        archiveDebt, unarchiveDebt, loadArchivedDebts,
        totalDebt, totalOwed, netBalance, monthlyPaymentTotal,
    } = useDebts()

    const userId = useSelector((state: RootState) => state.shared.user_id)
    const [activeTab, setActiveTab] = useState<'debts' | 'owed'>('debts')
    const [drawer, setDrawer] = useState<DrawerMode>({ open: false })
    const [unlinkedTCTransactions, setUnlinkedTCTransactions] = useState<{ id: string; name: string; value: number; date: string; display_name: string | null }[]>([])
    const [showRetroactiveTCModal, setShowRetroactiveTCModal] = useState(false)
    const [loadingUnlinkedTC, setLoadingUnlinkedTC] = useState(false)

    const handleOpenRetroactiveTC = async () => {
        setLoadingUnlinkedTC(true)
        try {
            const res = await fetchUnlinkedTC(userId)
            setUnlinkedTCTransactions(res.data ?? [])
            setShowRetroactiveTCModal(true)
        } finally {
            setLoadingUnlinkedTC(false)
        }
    }
    const [detailItem, setDetailItem] = useState<OwedItem | null>(null)
    const [showArchivedOwed, setShowArchivedOwed] = useState(false)
    const [showArchivedDebts, setShowArchivedDebts] = useState(false)
    const [selectedMonth, setSelectedMonth] = useState(currentMonthYear)
    const isCurrentMonth = useMemo(() => selectedMonth === currentMonthYear(), [selectedMonth])

    const tutorial = useTutorial('debts')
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
            {tutorial.isOpen && tutorial.config && (
                <TutorialModal
                    config={tutorial.config}
                    step={tutorial.step}
                    onNext={tutorial.next}
                    onPrev={tutorial.prev}
                    onClose={tutorial.close}
                />
            )}
            {/* Page header */}
            <div className="flex items-start gap-2">
                <div>
                    <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">{t('debts.title')}</h1>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-0.5">{t('debts.subtitle')}</p>
                </div>
                <button
                    onClick={tutorial.open}
                    className="p-1.5 text-secondary-300 dark:text-secondary-600 hover:text-primary-500 dark:hover:text-primary-400 transition-colors mt-1"
                    title="Cómo usar Deudas"
                >
                    <HelpCircle size={18} />
                </button>
                <button
                    onClick={handleOpenRetroactiveTC}
                    disabled={loadingUnlinkedTC}
                    className="ml-auto flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-secondary-600 dark:text-secondary-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-xl border border-secondary-200 dark:border-secondary-700 transition-colors disabled:opacity-50"
                    title="Vincular transacciones TC sin asignar"
                >
                    <Link2 size={13} />
                    Vincular TC
                </button>
            </div>

            {/* Month navigation */}
            <div className="flex items-center gap-2">
                <button
                    onClick={() => setSelectedMonth(prevMonthStr(selectedMonth))}
                    className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
                >
                    <ChevronLeft size={16} className="text-secondary-500" />
                </button>
                <span className="text-sm font-semibold text-secondary-700 dark:text-secondary-300 w-44 text-center capitalize">
                    {monthLabelStr(selectedMonth)}
                </span>
                <button
                    onClick={() => setSelectedMonth(nextMonthStr(selectedMonth))}
                    disabled={selectedMonth >= currentMonthYear()}
                    className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                    <ChevronRight size={16} className="text-secondary-500" />
                </button>
                {!isCurrentMonth && (
                    <button
                        onClick={() => setSelectedMonth(currentMonthYear())}
                        className="ml-2 text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
                    >
                        Ir a hoy
                    </button>
                )}
            </div>

            {/* Past month: history view */}
            {!isCurrentMonth && (
                <DebtHistoryView
                    monthYear={selectedMonth}
                    onMonthYearChange={setSelectedMonth}
                    hideNavigation
                />
            )}

            {/* Current month: full view */}
            {isCurrentMonth && (<>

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
                        onBatchArchiveResolved={batchArchiveResolved}
                        onViewOwedDetail={setDetailItem}
                        onBalanceAdjust={adjustDebtBalance}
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

            {/* Owed item detail modal */}
            {detailItem && (
                <OwedItemDetailModal
                    item={detailItem}
                    onClose={() => setDetailItem(null)}
                    onMarkPaid={(id) => { markOwedPaid(id); setDetailItem(null) }}
                />
            )}

            </>)}

            {showRetroactiveTCModal && (
                <RetroactiveTCLinkModal
                    transactions={unlinkedTCTransactions as never}
                    onClose={() => setShowRetroactiveTCModal(false)}
                    onSuccess={() => setShowRetroactiveTCModal(false)}
                />
            )}
        </div>
    )
}

export default Debts
