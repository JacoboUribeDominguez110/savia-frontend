import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useDebts } from '../hooks/useDebts'
import type { Debt, OwedItem, DrawerMode } from '../types/debts.types'

import DebtHero from './DebtHero'
import DebtList from './DebtList'
import DebtSidebar from './DebtSidebar'
import DebtInsights from './DebtInsights'
import DebtDrawer from './DebtDrawer'

const Debts = () => {
    const { t } = useTranslation()
    const {
        debts, owedItems,
        addDebt, updateDebt, removeDebt,
        addOwedItem, updateOwedItem, removeOwedItem, markOwedPaid,
        totalDebt, totalOwed, netBalance, monthlyPaymentTotal,
    } = useDebts()

    const [activeTab, setActiveTab] = useState<'debts' | 'owed'>('debts')
    const [drawer, setDrawer] = useState<DrawerMode>({ open: false })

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
                owedCount={owedItems.filter(o => o.status === 'pending').length}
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
                        onOpenAddOwed={() => setDrawer({ open: true, type: 'owed', mode: 'add' })}
                        onEditDebt={debt => setDrawer({ open: true, type: 'debt', mode: 'edit', debt })}
                        onDeleteDebt={removeDebt}
                        onEditOwed={item => setDrawer({ open: true, type: 'owed', mode: 'edit', item })}
                        onDeleteOwed={removeOwedItem}
                        onMarkOwedPaid={markOwedPaid}
                    />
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
        </div>
    )
}

export default Debts
