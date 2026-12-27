import { useEffect, useMemo, useRef, useState } from 'react'
import { LayoutList, BarChart2, Calendar, Upload, Tag, Download, CreditCard, X, CheckSquare, MapPin, TrendingUp, HelpCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'

import TransactionsSummary from './TransactionsSummary'
import TransactionsList from './TransactionsList'
import TransactionDetailModal from './TransactionDetailModal'
import BulkImportModal from './BulkImportModal'
import CategorizationReviewModal from './CategorizationReviewModal'
import SpendingAnalysis from './spending_analysis/SpendingAnalysis'
import IncomesTab from './IncomesTab'
import CreateEventModal from '../../events/components/CreateEventModal'
import FilterPopover from './FilterPopover'
import type { ActiveFilter } from './FilterPopover'

import { useTransactions } from '../hooks/useTransactions'
import { exportTransactionsToCsv } from '../utils/export.utils'
import { exportMonthlySummaryToPdf } from '../utils/pdf.utils'
import { useUncategorizedBadge } from '../hooks/useUncategorizedBadge'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import { useTutorial } from '../../tutorials/useTutorial'
import TutorialModal from '../../tutorials/TutorialModal'
import { useGoals } from '../../goals/hooks/useGoals'
import { useDebts } from '../../debts/hooks/useDebts'

import type { Transaction, TransactionPeriod } from '../types/transactions.types'
import { generatePeriodOptions } from '../types/transactions.types'

type Tab = 'transactions' | 'analysis' | 'incomes'

const TAB_KEY = 'savia_tx_tab'

const getEffectiveCategory = (t: { category_name: string | null; goal_id: string | null; debt_id: string | null }) =>
    t.category_name ?? (t.goal_id ? 'Objetivos' : t.debt_id ? 'Deudas / Compromisos' : 'Sin categoría')

const Transactions = () => {
    const { t } = useTranslation()
    const TABS: { id: Tab; label: string; icon: typeof LayoutList }[] = [
        { id: 'transactions', label: t('transactions.tabList'), icon: LayoutList },
        { id: 'analysis', label: t('transactions.tabAnalysis'), icon: BarChart2 },
        { id: 'incomes', label: 'Ingresos', icon: TrendingUp },
    ]

    const [searchParams, setSearchParams] = useSearchParams()

    const [activeTab, setActiveTab] = useState<Tab>(() => {
        if (searchParams.get('tab') === 'analysis') return 'analysis'
        try { return (sessionStorage.getItem(TAB_KEY) as Tab) ?? 'transactions' } catch { return 'transactions' }
    })
    const [period, setPeriod] = useState<TransactionPeriod>(() => {
        if (searchParams.has('goal_id') || searchParams.has('date')) return 'all_time'
        try {
            const saved = sessionStorage.getItem('savia_tx_period') as TransactionPeriod
            if (saved) return saved
        } catch { /* noop */ }
        const now = new Date()
        return `month:${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    })
    const [activeFilter, setActiveFilter] = useState<ActiveFilter | null>(() => {
        const budgetFromUrl = searchParams.get('budget_id')
        if (budgetFromUrl) return { type: 'budget', id: budgetFromUrl }
        try {
            const saved = sessionStorage.getItem('savia_tx_filter')
            if (saved) {
                const parsed = JSON.parse(saved) as ActiveFilter
                if (parsed?.type && parsed?.id) return parsed
            }
            const legacy = sessionStorage.getItem('savia_tx_budget')
            if (legacy) return { type: 'budget', id: legacy }
        } catch { /* noop */ }
        return null
    })
    const [goalFilter, setGoalFilter] = useState<string>(() => searchParams.get('goal_id') ?? '')
    const [dateFilter, setDateFilter] = useState<string>(() => searchParams.get('date') ?? '')
    const [tcOnly, setTcOnly] = useState(false)
    const [minValue, setMinValue] = useState('')
    const [maxValue, setMaxValue] = useState('')

    useEffect(() => {
        if (searchParams.has('tab')) {
            setSearchParams(prev => { prev.delete('tab'); return prev }, { replace: true })
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    useEffect(() => {
        try { sessionStorage.setItem(TAB_KEY, activeTab) } catch { /* noop */ }
    }, [activeTab])

    useEffect(() => {
        try { sessionStorage.setItem('savia_tx_period', period) } catch { /* noop */ }
    }, [period])

    useEffect(() => {
        try {
            if (activeFilter) sessionStorage.setItem('savia_tx_filter', JSON.stringify(activeFilter))
            else sessionStorage.removeItem('savia_tx_filter')
        } catch { /* noop */ }
    }, [activeFilter])

    const clearDeepFilter = (key: 'goal_id' | 'date' | 'budget_id') => {
        setSearchParams(prev => { prev.delete(key); return prev })
        if (key === 'goal_id') setGoalFilter('')
        if (key === 'date') {
            setDateFilter('')
            const n = new Date()
            const newPeriod = `month:${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}` as TransactionPeriod
            setPeriod(newPeriod)
            try { sessionStorage.setItem('savia_tx_period', newPeriod) } catch { /* noop */ }
        }
        if (key === 'budget_id') setActiveFilter(null)
    }

    const [selected, setSelected] = useState<Transaction | null>(null)
    const [showImport, setShowImport] = useState(false)
    const [showReview, setShowReview] = useState(false)
    const [selectionMode, setSelectionMode] = useState(false)
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
    const [showCreateEvent, setShowCreateEvent] = useState(false)

    const toggleSelect = (id: string) => {
        setSelectedIds(prev => {
            const next = new Set(prev)
            if (next.has(id)) next.delete(id); else next.add(id)
            return next
        })
    }

    const exitSelectionMode = () => { setSelectionMode(false); setSelectedIds(new Set()) }

    const { formatCurrency } = useUserPreferences()
    const { transactions, isLoading, error, refetch } = useTransactions(period)
    const { groups: uncategorizedGroups, anonymousTransfers, count: uncategorizedCount, refetch: refetchBadge } = useUncategorizedBadge()
    const { columns: goalColumns } = useGoals()
    const { debts: debtList } = useDebts()

    const savedScrollRef = useRef(0)
    const handleTransactionSuccess = () => {
        savedScrollRef.current = window.scrollY
        refetch()
    }
    useEffect(() => {
        if (!isLoading && savedScrollRef.current > 0) {
            const y = savedScrollRef.current
            savedScrollRef.current = 0
            requestAnimationFrame(() => window.scrollTo({ top: y, behavior: 'instant' }))
        }
    }, [isLoading])

    const budgetOptions = useMemo(() => {
        const seen = new Set<string>()
        const options: { id: string; name: string }[] = []
        for (const t of transactions) {
            if (t.budget_id !== null && t.budget_name) {
                const key = String(t.budget_id)
                if (!seen.has(key)) {
                    seen.add(key)
                    options.push({ id: key, name: t.budget_name })
                }
            }
        }
        return options.sort((a, b) => a.name.localeCompare(b.name, 'es'))
    }, [transactions])

    const categoryOptions = useMemo(() => {
        const seen = new Set<string>()
        const options: { id: string; name: string }[] = []
        for (const t of transactions) {
            const catName = getEffectiveCategory(t)
            if (!seen.has(catName)) {
                seen.add(catName)
                options.push({ id: catName, name: catName })
            }
        }
        return options.sort((a, b) => a.name.localeCompare(b.name, 'es'))
    }, [transactions])

    const goalOptions = useMemo(() =>
        Object.values(goalColumns).flat()
            .filter(g => !g.isIdea && !g.isArchived)
            .map(g => ({ id: g.id, name: g.title }))
            .sort((a, b) => a.name.localeCompare(b.name, 'es')),
        [goalColumns],
    )

    const debtOptions = useMemo(() =>
        debtList
            .filter(d => !d.is_archived)
            .map(d => ({ id: d.id, name: d.name }))
            .sort((a, b) => a.name.localeCompare(b.name, 'es')),
        [debtList],
    )

    const hasTcTransactions = useMemo(() => transactions.some(t => t.payment_source === 'tc'), [transactions])

    const filteredTransactions = useMemo(() => {
        let result = transactions
        if (tcOnly) result = result.filter(t => t.payment_source === 'tc')
        if (activeFilter?.type === 'budget') result = result.filter(t => String(t.budget_id) === activeFilter.id)
        if (activeFilter?.type === 'goal') result = result.filter(t => t.goal_id === activeFilter.id)
        if (activeFilter?.type === 'debt') result = result.filter(t => t.debt_id === activeFilter.id)
        if (activeFilter?.type === 'category') result = result.filter(t => getEffectiveCategory(t) === activeFilter.id)
        if (goalFilter) result = result.filter(t => t.goal_id === goalFilter)
        if (dateFilter) result = result.filter(t => t.date.startsWith(dateFilter))
        const min = minValue !== '' ? parseFloat(minValue) : null
        const max = maxValue !== '' ? parseFloat(maxValue) : null
        if (min !== null) result = result.filter(t => t.value >= min)
        if (max !== null) result = result.filter(t => t.value <= max)
        return result
    }, [transactions, activeFilter, goalFilter, dateFilter, tcOnly, minValue, maxValue])

    const { income, totalExpenses } = useMemo(() => ({
        income: filteredTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.value, 0),
        totalExpenses: filteredTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.value, 0),
    }), [filteredTransactions])

    const selectedTransactions = useMemo(
        () => filteredTransactions.filter(t => selectedIds.has(t.id)),
        [filteredTransactions, selectedIds],
    )

    const tutorial = useTutorial('transactions')

    return (
        <div>
            {tutorial.isOpen && tutorial.config && (
                <TutorialModal
                    config={tutorial.config}
                    step={tutorial.step}
                    onNext={tutorial.next}
                    onPrev={tutorial.prev}
                    onClose={tutorial.close}
                />
            )}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between mb-6">
                <div className="flex items-center gap-2">
                    <div>
                        <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">{t('transactions.title')}</h1>
                        <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1">{t('transactions.subtitle')}</p>
                    </div>
                    <button
                        onClick={tutorial.open}
                        className="p-1.5 text-secondary-300 dark:text-secondary-600 hover:text-primary-500 dark:hover:text-primary-400 transition-colors self-start mt-1"
                        title="Cómo usar Movimientos"
                    >
                        <HelpCircle size={18} />
                    </button>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                    {uncategorizedCount > 0 && (
                        <button
                            type="button"
                            onClick={() => setShowReview(true)}
                            className="flex items-center gap-2 px-3 py-2 bg-warning-50 border border-warning-200 text-warning-700 text-sm font-medium rounded-xl hover:bg-warning-100 transition-colors"
                        >
                            <Tag size={14} />
                            {t('transactions.withoutBudget', { count: uncategorizedCount })}
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => exportTransactionsToCsv(transactions, period)}
                        disabled={transactions.length === 0}
                        className="hidden sm:flex items-center gap-2 px-4 py-2 border border-secondary-200 dark:border-secondary-700 text-secondary-700 dark:text-secondary-200 text-sm font-medium rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-700 active:bg-secondary-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                        <Download size={15} />
                        {t('transactions.export')}
                    </button>
                    <button
                        type="button"
                        onClick={() => exportMonthlySummaryToPdf(transactions, period, formatCurrency)}
                        disabled={transactions.length === 0}
                        className="hidden sm:flex items-center gap-2 px-4 py-2 border border-secondary-200 dark:border-secondary-700 text-secondary-700 dark:text-secondary-200 text-sm font-medium rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-700 active:bg-secondary-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                        <Download size={15} />
                        PDF
                    </button>
                    {activeTab === 'transactions' && (
                        <button
                            type="button"
                            onClick={() => selectionMode ? exitSelectionMode() : setSelectionMode(true)}
                            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl transition-colors border ${selectionMode
                                ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                                : 'border-secondary-200 dark:border-secondary-700 text-secondary-700 dark:text-secondary-200 hover:bg-secondary-50 dark:hover:bg-secondary-700'
                            }`}
                        >
                            <CheckSquare size={15} />
                            {selectionMode ? 'Cancelar' : 'Seleccionar'}
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => setShowImport(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white text-sm font-medium rounded-xl hover:bg-primary-600 active:bg-primary-700 transition-colors"
                    >
                        <Upload size={15} />
                        {t('transactions.import')}
                    </button>
                </div>
            </div>

            <div className="flex gap-1 bg-secondary-100 dark:bg-secondary-800 p-1 rounded-xl w-fit mb-6">
                {TABS.map(tab => {
                    const Icon = tab.icon
                    const isActive = activeTab === tab.id
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isActive
                                ? 'bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white shadow-sm'
                                : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200'
                                }`}
                        >
                            <Icon size={15} />
                            {tab.label}
                        </button>
                    )
                })}
            </div>

            {activeTab === 'incomes' ? (
                <IncomesTab />
            ) : activeTab === 'transactions' ? (
                <div className="flex gap-5 items-start">
                    {/* Sidebar de filtros — solo desktop */}
                    <aside className="hidden md:flex flex-col gap-4 w-44 shrink-0 sticky top-24 bg-white dark:bg-secondary-800 rounded-2xl p-4 border border-secondary-100 dark:border-secondary-700 shadow-sm">
                        <div className="space-y-1.5">
                            <p className="text-xs font-semibold text-secondary-400 dark:text-secondary-500 uppercase tracking-wide">Período</p>
                            <select
                                value={period}
                                onChange={e => { setPeriod(e.target.value as TransactionPeriod); setActiveFilter(null); setTcOnly(false) }}
                                className="w-full text-sm border border-secondary-200 dark:border-secondary-700 rounded-lg px-2.5 py-1.5 bg-white dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
                            >
                                {generatePeriodOptions().map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <p className="text-xs font-semibold text-secondary-400 dark:text-secondary-500 uppercase tracking-wide">Filtrar por</p>
                            <FilterPopover
                                activeFilter={activeFilter}
                                onChange={setActiveFilter}
                                budgets={budgetOptions}
                                goals={goalOptions}
                                debts={debtOptions}
                                categories={categoryOptions}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-semibold text-secondary-400 dark:text-secondary-500 uppercase tracking-wide">Valor</p>
                                {(minValue || maxValue) && (
                                    <button onClick={() => { setMinValue(''); setMaxValue('') }} className="text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-200 transition-colors">
                                        <X size={11} />
                                    </button>
                                )}
                            </div>
                            <input
                                type="number" min={0} value={minValue}
                                onChange={e => setMinValue(e.target.value)}
                                placeholder="Mínimo"
                                className={`w-full text-sm border rounded-lg px-2.5 py-1.5 bg-white dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 ${minValue ? 'border-primary-400 dark:border-primary-500' : 'border-secondary-200 dark:border-secondary-700'}`}
                            />
                            <input
                                type="number" min={0} value={maxValue}
                                onChange={e => setMaxValue(e.target.value)}
                                placeholder="Máximo"
                                className={`w-full text-sm border rounded-lg px-2.5 py-1.5 bg-white dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 ${maxValue ? 'border-primary-400 dark:border-primary-500' : 'border-secondary-200 dark:border-secondary-700'}`}
                            />
                        </div>

                        {hasTcTransactions && (
                            <button
                                type="button"
                                onClick={() => setTcOnly(v => !v)}
                                className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-medium transition-colors ${tcOnly ? 'border-purple-400 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400' : 'border-secondary-200 dark:border-secondary-700 text-secondary-600 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700'}`}
                            >
                                <CreditCard size={13} />
                                Solo TC
                            </button>
                        )}
                    </aside>

                    {/* Contenido principal */}
                    <div className="flex-1 min-w-0">
                        {/* Filtros compactos — solo móvil */}
                        <div className="flex md:hidden items-center gap-2 flex-wrap mb-4">
                            <div className="flex items-center gap-2">
                                <Calendar size={14} className="text-secondary-400" />
                                <select
                                    value={period}
                                    onChange={e => { setPeriod(e.target.value as TransactionPeriod); setActiveFilter(null); setTcOnly(false) }}
                                    className="text-sm border border-secondary-200 dark:border-secondary-700 rounded-lg px-3 py-1.5 bg-white dark:bg-secondary-800 text-secondary-700 dark:text-secondary-200 focus:outline-none"
                                >
                                    {generatePeriodOptions().map(opt => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                            </div>
                            {hasTcTransactions && (
                                <button
                                    type="button"
                                    onClick={() => setTcOnly(v => !v)}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors ${tcOnly ? 'border-purple-400 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400' : 'border-secondary-200 dark:border-secondary-700 text-secondary-600 dark:text-secondary-300'}`}
                                >
                                    <CreditCard size={13} />
                                    TC
                                </button>
                            )}
                            <FilterPopover
                                activeFilter={activeFilter}
                                onChange={setActiveFilter}
                                budgets={budgetOptions}
                                goals={goalOptions}
                                debts={debtOptions}
                                categories={categoryOptions}
                            />
                        </div>

                        {(goalFilter || dateFilter) && (
                            <div className="flex flex-wrap gap-2 mb-4">
                                {goalFilter && (
                                    <span className="flex items-center gap-1.5 px-3 py-1 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 text-primary-700 dark:text-primary-300 text-xs font-medium rounded-full">
                                        Meta activa
                                        <button onClick={() => clearDeepFilter('goal_id')} className="hover:text-primary-900 dark:hover:text-primary-100"><X size={11} /></button>
                                    </span>
                                )}
                                {dateFilter && (
                                    <span className="flex items-center gap-1.5 px-3 py-1 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 text-primary-700 dark:text-primary-300 text-xs font-medium rounded-full">
                                        Día: {dateFilter}
                                        <button onClick={() => clearDeepFilter('date')} className="hover:text-primary-900 dark:hover:text-primary-100"><X size={11} /></button>
                                    </span>
                                )}
                            </div>
                        )}

                        <TransactionsSummary income={income} expenses={totalExpenses} />
                        <TransactionsList
                            transactions={filteredTransactions}
                            isLoading={isLoading}
                            error={error}
                            onTransactionClick={selectionMode ? undefined : setSelected}
                            selectionMode={selectionMode}
                            selectedIds={selectedIds}
                            onToggleSelect={toggleSelect}
                            groupByBudget={activeFilter?.type === 'category'}
                        />
                    </div>
                </div>
            ) : (
                <SpendingAnalysis />
            )}

            {selectionMode && selectedIds.size > 0 && (
                <div className="fixed bottom-6 inset-x-4 z-40 flex justify-center" style={{ bottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}>
                    <button
                        onClick={() => setShowCreateEvent(true)}
                        className="flex items-center gap-3 px-5 py-3.5 bg-primary-500 text-white font-medium rounded-2xl shadow-lg hover:bg-primary-600 active:bg-primary-700 transition-all"
                    >
                        <MapPin size={16} className="shrink-0" />
                        <span>Crear salida ({selectedIds.size})</span>
                    </button>
                </div>
            )}

            <TransactionDetailModal
                transaction={selected}
                onClose={() => setSelected(null)}
                onSuccess={handleTransactionSuccess}
            />

            {showImport && (
                <BulkImportModal
                    onClose={() => setShowImport(false)}
                    onSuccess={() => { refetch(); refetchBadge() }}
                />
            )}

            {showReview && (uncategorizedGroups.length > 0 || anonymousTransfers.length > 0) && (
                <CategorizationReviewModal
                    groups={uncategorizedGroups}
                    anonymousTransfers={anonymousTransfers}
                    onClose={() => setShowReview(false)}
                    onComplete={() => { refetch(); refetchBadge() }}
                />
            )}

            {showCreateEvent && (
                <CreateEventModal
                    transactions={selectedTransactions}
                    onClose={() => setShowCreateEvent(false)}
                    onCreated={() => { exitSelectionMode(); refetch() }}
                />
            )}
        </div>
    )
}

export default Transactions
