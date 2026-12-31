import { useState, useEffect, useMemo } from 'react'
import { X } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import DatePicker from '../../../components/shared/DatePicker'
import MonthPicker from '../../../components/shared/MonthPicker'

import type { Debt, OwedItem, DrawerMode, DebtCategory, PaymentFrequency, OwedStatus } from '../types/debts.types'
import { calculateLoan, CATEGORY_LABELS, FREQUENCY_LABELS, formatCOP } from '../helpers/debts.helpers'
import { fetchPlatformUsers } from '../api/debts.api'
import { getTransactions } from '../../transactions/api/transactions.api'
import type { RootState } from '../../../store'

// ─── Field helpers ─────────────────────────────────────────────────────────────

const Label = ({ children }: { children: React.ReactNode }) => (
    <label className="block text-xs font-medium text-secondary-600 dark:text-secondary-300 mb-1">{children}</label>
)

const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input
        {...props}
        className="w-full text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg px-3 py-2 text-secondary-900 dark:text-white bg-white dark:bg-secondary-700 outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-all"
    />
)

const Select = (props: React.SelectHTMLAttributes<HTMLSelectElement>) => (
    <select
        {...props}
        className="w-full text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg px-3 py-2 text-secondary-900 dark:text-secondary-200 outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-all bg-white dark:bg-secondary-700"
    />
)

// ─── Form state types ──────────────────────────────────────────────────────────

interface DebtForm {
    name: string; creditor_name: string; original_value: string; current_value: string
    interest_rate: string; payment_frequency: PaymentFrequency; start_date: string
    end_date: string; due_date: string; category: DebtCategory; monthly_payment: string
    start_month: string; initial_balance: string
}

interface OwedForm {
    name: string; amount: string; loan_date: string; last_payment_date: string
    expected_payment_date: string; notes: string; status: OwedStatus
    direction: 'lent' | 'borrowed'; linked_user_id: string
}

interface CalcForm { principal: string; ea: string; months: string }

const emptyDebt: DebtForm = {
    name: '', creditor_name: '', original_value: '', current_value: '', interest_rate: '',
    payment_frequency: 'monthly', start_date: '', end_date: '', due_date: '', category: 'personal', monthly_payment: '', start_month: '', initial_balance: '',
}

const emptyOwed = (direction: 'lent' | 'borrowed' = 'lent'): OwedForm => ({
    name: '', amount: '', loan_date: '', last_payment_date: '', expected_payment_date: '', notes: '', status: 'pending', direction, linked_user_id: '',
})

// ─── Drawer ────────────────────────────────────────────────────────────────────

interface DebtDrawerProps {
    drawer: DrawerMode
    onClose: () => void
    onSaveDebt: (debt: Omit<Debt, 'id'>) => void
    onSaveOwed: (item: Omit<OwedItem, 'id'>) => void
}

const DebtDrawer = ({ drawer, onClose, onSaveDebt, onSaveOwed }: DebtDrawerProps) => {
    const [debtTab, setDebtTab] = useState<'manual' | 'calculator'>('manual')
    const [debtForm, setDebtForm] = useState<DebtForm>(emptyDebt)
    const [owedForm, setOwedForm] = useState<OwedForm>(emptyOwed())
    const [calcForm, setCalcForm] = useState<CalcForm>({ principal: '', ea: '', months: '' })
    const [linkedTransactionId, setLinkedTransactionId] = useState<string | null>(null)
    const [txSearch, setTxSearch] = useState('')
    const [showTxPicker, setShowTxPicker] = useState(false)

    const userId = useSelector((state: RootState) => state.shared.user_id)

    const { data: platformUsersRes } = useQuery({
        queryKey: ['platform-users'],
        queryFn: fetchPlatformUsers,
        staleTime: 5 * 60 * 1000,
    })
    const platformUsers = platformUsersRes?.data ?? []

    const isNewDebt = drawer.open && drawer.type === 'debt' && drawer.mode === 'add'
    const { data: txRes } = useQuery({
        queryKey: ['transactions-for-debt-link', userId, 'all_time'],
        queryFn: () => getTransactions(userId, 'all_time'),
        enabled: isNewDebt,
        staleTime: 2 * 60 * 1000,
    })
    const availableTxs = (txRes?.data ?? []).filter(t => t.type === 'expense' && !t.debt_id)
    const filteredTxs = txSearch
        ? availableTxs.filter(t => (t.name ?? '').toLowerCase().includes(txSearch.toLowerCase()))
        : availableTxs.slice(0, 30)

    useEffect(() => {
        if (!drawer.open) return
        setLinkedTransactionId(null)
        setTxSearch('')
        setShowTxPicker(false)
        setDebtTab('manual')
        if (drawer.type === 'debt' && drawer.mode === 'edit') {
            const d = drawer.debt
            setDebtForm({
                name: d.name, creditor_name: d.creditor_name,
                original_value: String(d.original_value), current_value: String(d.current_value),
                interest_rate: String(d.interest_rate), payment_frequency: d.payment_frequency,
                start_date: d.start_date ?? '', end_date: d.end_date ?? '',
                due_date: String(d.due_date), category: d.category, monthly_payment: String(d.monthly_payment),
                start_month: d.start_month ?? '',
                initial_balance: d.initial_balance != null ? String(d.initial_balance) : '',
            })
        } else if (drawer.type === 'owed' && drawer.mode === 'edit') {
            const o = drawer.item
            const toDate = (s: string | null | undefined) => s ? s.split('T')[0] : ''
            setOwedForm({
                name: o.name, amount: String(o.amount),
                loan_date: toDate(o.loan_date),
                last_payment_date: toDate(o.last_payment_date),
                expected_payment_date: toDate(o.expected_payment_date),
                notes: o.notes ?? '', status: o.status,
                direction: o.direction ?? 'lent',
                linked_user_id: o.linked_user_id ?? '',
            })
        } else {
            setDebtForm(emptyDebt)
            const defaultDir = drawer.type === 'owed' && drawer.mode === 'add' ? (drawer.defaultDirection ?? 'lent') : 'lent'
            setOwedForm(emptyOwed(defaultDir))
            setCalcForm({ principal: '', ea: '', months: '' })
        }
    }, [drawer])

    const estimate = useMemo(() => {
        const p = parseFloat(calcForm.principal)
        const ea = parseFloat(calcForm.ea)
        const m = parseInt(calcForm.months)
        if (!p || !ea || !m || m <= 0) return null
        return calculateLoan(p, ea, m)
    }, [calcForm])

    const handleUseEstimate = () => {
        if (!estimate) return
        const months = parseInt(calcForm.months)
        const end = new Date()
        end.setMonth(end.getMonth() + months)
        setDebtForm(prev => ({
            ...prev,
            original_value: calcForm.principal,
            current_value: calcForm.principal,
            interest_rate: calcForm.ea,
            end_date: end.toISOString().split('T')[0],
            monthly_payment: String(Math.round(estimate.monthlyPayment)),
        }))
        setDebtTab('manual')
    }

    const isCard = debtForm.category === 'tarjeta'

    const handleSubmitDebt = () => {
        if (!debtForm.name || !debtForm.creditor_name) return
        if (isCard && !debtForm.current_value) return
        if (!isCard && !debtForm.original_value) return
        const currentVal = parseFloat(debtForm.current_value) || parseFloat(debtForm.original_value) || 0
        const originalVal = isCard ? currentVal : (parseFloat(debtForm.original_value) || 0)
        onSaveDebt({
            name: debtForm.name, creditor_name: debtForm.creditor_name,
            original_value: originalVal,
            current_value: currentVal,
            interest_rate: parseFloat(debtForm.interest_rate) || 0,
            payment_frequency: debtForm.payment_frequency,
            start_date: debtForm.start_date, end_date: isCard ? '' : debtForm.end_date,
            due_date: parseInt(debtForm.due_date) || 1,
            category: debtForm.category,
            monthly_payment: parseFloat(debtForm.monthly_payment) || 0,
            start_month: debtForm.start_month || null,
            linked_transaction_id: linkedTransactionId ?? undefined,
            initial_balance: isCard && debtForm.initial_balance ? (parseFloat(debtForm.initial_balance) || undefined) : undefined,
        })
    }

    const handleSubmitOwed = () => {
        if (!owedForm.name || !owedForm.amount) return
        onSaveOwed({
            name: owedForm.name, amount: parseFloat(owedForm.amount) || 0,
            direction: owedForm.direction,
            loan_date: owedForm.loan_date || null,
            last_payment_date: owedForm.last_payment_date || null,
            expected_payment_date: owedForm.expected_payment_date || null,
            notes: owedForm.notes, status: owedForm.status,
            linked_user_id: owedForm.linked_user_id || null,
        })
    }

    const isDebt = drawer.open && drawer.type === 'debt'
    const isOwed = drawer.open && drawer.type === 'owed'
    const title = !drawer.open ? '' : drawer.mode === 'add'
        ? (isDebt ? 'Nueva deuda' : owedForm.direction === 'borrowed' ? 'Registrar préstamo recibido' : 'Registrar cobro pendiente')
        : (isDebt ? 'Editar deuda' : 'Editar registro')

    const df = (k: keyof DebtForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        setDebtForm(prev => ({ ...prev, [k]: e.target.value }))
    const of = (k: keyof OwedForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
        setOwedForm(prev => ({ ...prev, [k]: e.target.value }))
    const cf = (k: keyof CalcForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
        setCalcForm(prev => ({ ...prev, [k]: e.target.value }))

    return (
        <div className={`fixed inset-0 z-50 transition-all duration-300 ${drawer.open ? 'visible' : 'invisible'}`}>
            <div
                className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${drawer.open ? 'opacity-100' : 'opacity-0'}`}
                onClick={onClose}
            />
            <div className={`absolute right-0 top-0 h-full w-full max-w-md bg-white dark:bg-secondary-800 shadow-2xl flex flex-col transition-transform duration-300 ${drawer.open ? 'translate-x-0' : 'translate-x-full'}`}>

                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-secondary-100 dark:border-secondary-700 shrink-0">
                    <h2 className="text-base font-semibold text-secondary-900 dark:text-white">{title}</h2>
                    <button onClick={onClose} className="p-1.5 rounded-lg text-secondary-400 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors">
                        <X size={18} />
                    </button>
                </div>

                {/* Tab bar for debts */}
                {isDebt && (
                    <div className="flex border-b border-secondary-100 dark:border-secondary-700 shrink-0">
                        {(['manual', 'calculator'] as const).map(tab => (
                            <button
                                key={tab}
                                onClick={() => setDebtTab(tab)}
                                className={`flex-1 py-3 text-sm font-medium transition-colors ${
                                    debtTab === tab
                                        ? 'text-primary-600 border-b-2 border-primary-500'
                                        : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200'
                                }`}
                            >
                                {tab === 'manual' ? 'Manual' : 'Calculadora'}
                            </button>
                        ))}
                    </div>
                )}

                {/* Body */}
                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">

                    {/* ── Debt manual form ── */}
                    {isDebt && debtTab === 'manual' && (
                        <>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <Label>Categoría</Label>
                                    <Select value={debtForm.category} onChange={df('category')}>
                                        {(Object.entries(CATEGORY_LABELS) as [DebtCategory, string][]).map(([k, v]) => (
                                            <option key={k} value={k}>{v}</option>
                                        ))}
                                    </Select>
                                </div>
                                <div className="col-span-2">
                                    <Label>{isCard ? 'Nombre de la tarjeta *' : 'Nombre de la deuda *'}</Label>
                                    <Input placeholder={isCard ? 'ej. Visa Bancolombia' : 'ej. Crédito hipotecario'} value={debtForm.name} onChange={df('name')} />
                                </div>
                                <div className="col-span-2">
                                    <Label>{isCard ? 'Banco emisor *' : 'Acreedor *'}</Label>
                                    <Input placeholder={isCard ? 'ej. Bancolombia' : 'ej. Banco Davivienda'} value={debtForm.creditor_name} onChange={df('creditor_name')} />
                                </div>

                                {isCard ? (
                                    <>
                                        <div className="col-span-2">
                                            <Label>Saldo actual *</Label>
                                            <Input type="number" min="0" placeholder="0" value={debtForm.current_value} onChange={df('current_value')} />
                                        </div>
                                        <div>
                                            <Label>Abono mensual estimado</Label>
                                            <Input type="number" min="0" placeholder="0" value={debtForm.monthly_payment} onChange={df('monthly_payment')} />
                                        </div>
                                        <div>
                                            <Label>Tasa de interés (% EA)</Label>
                                            <Input type="number" min="0" step="0.1" placeholder="0.0" value={debtForm.interest_rate} onChange={df('interest_rate')} />
                                        </div>
                                        <div className="col-span-2">
                                            <Label>Día de corte</Label>
                                            <Input type="number" min="1" max="31" placeholder="ej. 15" value={debtForm.due_date} onChange={df('due_date')} />
                                        </div>
                                        <div className="col-span-2">
                                            <Label>Saldo inicial (antes de Savia)</Label>
                                            <Input type="number" min="0" placeholder="Dejar vacío si no aplica" value={debtForm.initial_balance} onChange={df('initial_balance')} />
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div>
                                            <Label>Valor original *</Label>
                                            <Input type="number" min="0" placeholder="0" value={debtForm.original_value} onChange={df('original_value')} />
                                        </div>
                                        <div>
                                            <Label>Valor actual</Label>
                                            <Input type="number" min="0" placeholder="0" value={debtForm.current_value} onChange={df('current_value')} />
                                        </div>
                                        <div>
                                            <Label>Tasa de interés (% EA)</Label>
                                            <Input type="number" min="0" step="0.1" placeholder="0.0" value={debtForm.interest_rate} onChange={df('interest_rate')} />
                                        </div>
                                        <div>
                                            <Label>Cuota mensual</Label>
                                            <Input type="number" min="0" placeholder="0" value={debtForm.monthly_payment} onChange={df('monthly_payment')} />
                                        </div>
                                        <div>
                                            <Label>Frecuencia de pago</Label>
                                            <Select value={debtForm.payment_frequency} onChange={df('payment_frequency')}>
                                                {(Object.entries(FREQUENCY_LABELS) as [PaymentFrequency, string][]).map(([k, v]) => (
                                                    <option key={k} value={k}>{v}</option>
                                                ))}
                                            </Select>
                                        </div>
                                        <div>
                                            <Label>Día de pago del mes</Label>
                                            <Input type="number" min="1" max="31" placeholder="5" value={debtForm.due_date} onChange={df('due_date')} />
                                        </div>
                                        <div>
                                            <Label>Fecha inicio</Label>
                                            <DatePicker value={debtForm.start_date} onChange={v => setDebtForm(p => ({ ...p, start_date: v }))} />
                                        </div>
                                        <div>
                                            <Label>Fecha fin</Label>
                                            <DatePicker value={debtForm.end_date} onChange={v => setDebtForm(p => ({ ...p, end_date: v }))} />
                                        </div>
                                        <div className="col-span-2">
                                            <Label>Mes de inicio en historial (opcional)</Label>
                                            <MonthPicker value={debtForm.start_month} onChange={v => setDebtForm(p => ({ ...p, start_month: v }))} clearable placeholder="Sin mes de inicio" />
                                        </div>
                                    </>
                                )}
                            </div>

                            {isNewDebt && (
                                <div>
                                    <label className="block text-xs font-medium text-secondary-600 dark:text-secondary-300 mb-1">Vincular a transacción pasada (opcional)</label>
                                    {linkedTransactionId ? (
                                        <div className="flex items-center gap-2 p-2 bg-primary-50 dark:bg-primary-900/20 rounded-lg border border-primary-200 dark:border-primary-800">
                                            <span className="flex-1 text-xs text-primary-700 dark:text-primary-300 truncate">
                                                {availableTxs.find(t => t.id === linkedTransactionId)?.name ?? linkedTransactionId}
                                            </span>
                                            <button type="button" onClick={() => setLinkedTransactionId(null)} className="text-xs text-secondary-400 hover:text-secondary-600">✕</button>
                                        </div>
                                    ) : (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => setShowTxPicker(p => !p)}
                                                className="w-full text-left text-sm border border-dashed border-secondary-300 dark:border-secondary-600 rounded-lg px-3 py-2 text-secondary-400 dark:text-secondary-500 hover:border-primary-400 hover:text-primary-600 transition-colors"
                                            >
                                                {showTxPicker ? 'Ocultar transacciones' : 'Seleccionar transacción...'}
                                            </button>
                                            {showTxPicker && (
                                                <div className="mt-1 border border-secondary-200 dark:border-secondary-600 rounded-lg overflow-hidden">
                                                    <input
                                                        type="text"
                                                        placeholder="Buscar..."
                                                        value={txSearch}
                                                        onChange={e => setTxSearch(e.target.value)}
                                                        className="w-full px-3 py-2 text-sm border-b border-secondary-200 dark:border-secondary-600 bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white outline-none"
                                                    />
                                                    <div className="max-h-40 overflow-y-auto">
                                                        {filteredTxs.length === 0 ? (
                                                            <p className="text-xs text-secondary-400 text-center py-3">Sin resultados</p>
                                                        ) : filteredTxs.map(t => (
                                                            <button
                                                                key={t.id}
                                                                type="button"
                                                                onClick={() => { setLinkedTransactionId(t.id); setShowTxPicker(false); setTxSearch('') }}
                                                                className="w-full text-left px-3 py-2 text-xs hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors border-b border-secondary-100 dark:border-secondary-700 last:border-0"
                                                            >
                                                                <span className="font-medium text-secondary-700 dark:text-secondary-300">{t.name}</span>
                                                                <span className="ml-2 text-secondary-400">{formatCOP(t.value)} · {new Date(t.date + 'T12:00:00').toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: '2-digit' })}</span>
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                            )}
                        </>
                    )}

                    {/* ── Debt calculator ── */}
                    {isDebt && debtTab === 'calculator' && (
                        <>
                            <p className="text-xs text-secondary-500 dark:text-secondary-400">Calcula la cuota mensual dado un préstamo.</p>
                            <div className="space-y-4">
                                <div>
                                    <Label>Monto del préstamo</Label>
                                    <Input type="number" min="0" placeholder="0" value={calcForm.principal} onChange={cf('principal')} />
                                </div>
                                <div>
                                    <Label>Tasa de interés (% EA)</Label>
                                    <Input type="number" min="0" step="0.1" placeholder="0.0" value={calcForm.ea} onChange={cf('ea')} />
                                </div>
                                <div>
                                    <Label>Plazo (meses)</Label>
                                    <Input type="number" min="1" placeholder="12" value={calcForm.months} onChange={cf('months')} />
                                </div>
                            </div>

                            {estimate ? (
                                <div className="mt-2 rounded-xl bg-secondary-50 dark:bg-secondary-700 border border-secondary-200 dark:border-secondary-600 p-4 space-y-3">
                                    {[
                                        ['Cuota mensual', formatCOP(estimate.monthlyPayment), 'text-secondary-900 dark:text-white font-bold text-base'],
                                        ['Total a pagar', formatCOP(estimate.totalPayment), 'text-secondary-700 dark:text-secondary-300'],
                                        ['Total intereses', formatCOP(estimate.totalInterest), 'text-red-500'],
                                        ['Finaliza en', estimate.endDate, 'text-secondary-700 dark:text-secondary-300'],
                                    ].map(([label, val, cls]) => (
                                        <div key={label} className="flex justify-between items-center">
                                            <span className="text-xs text-secondary-500 dark:text-secondary-400">{label}</span>
                                            <span className={`text-sm ${cls}`}>{val}</span>
                                        </div>
                                    ))}
                                    <button
                                        onClick={handleUseEstimate}
                                        className="w-full mt-2 py-2 rounded-lg text-sm font-medium text-primary-600 dark:text-primary-400 border border-primary-200 dark:border-primary-800 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                                    >
                                        Usar estos valores →
                                    </button>
                                </div>
                            ) : (
                                <div className="rounded-xl bg-secondary-50 dark:bg-secondary-700 border border-dashed border-secondary-200 dark:border-secondary-600 p-6 text-center">
                                    <p className="text-xs text-secondary-400 dark:text-secondary-500">Completa los campos para ver el resultado</p>
                                </div>
                            )}
                        </>
                    )}

                    {/* ── Owed form ── */}
                    {isOwed && (
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <Label>Tipo *</Label>
                                <div className="flex gap-2">
                                    {(['lent', 'borrowed'] as const).map(dir => (
                                        <button
                                            key={dir}
                                            type="button"
                                            onClick={() => setOwedForm(prev => ({ ...prev, direction: dir }))}
                                            className={`flex-1 py-2 text-xs font-medium rounded-lg border transition-colors ${
                                                owedForm.direction === dir
                                                    ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-300 dark:border-primary-700 text-primary-700 dark:text-primary-400'
                                                    : 'border-secondary-200 dark:border-secondary-600 text-secondary-500 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-700'
                                            }`}
                                        >
                                            {dir === 'lent' ? 'Presté (me deben)' : 'Me prestaron (debo)'}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="col-span-2">
                                <Label>Nombre *</Label>
                                <Input placeholder="ej. Juan García" value={owedForm.name} onChange={of('name')} />
                            </div>
                            {platformUsers.length > 0 && (
                                <div className="col-span-2">
                                    <Label>Usuario Savia (opcional)</Label>
                                    <Select value={owedForm.linked_user_id} onChange={of('linked_user_id')}>
                                        <option value="">Sin vincular</option>
                                        {platformUsers.map(u => (
                                            <option key={u.id} value={u.id}>{u.full_name} · {u.email}</option>
                                        ))}
                                    </Select>
                                </div>
                            )}
                            <div className="col-span-2">
                                <Label>Monto *</Label>
                                <Input type="number" min="0" placeholder="0" value={owedForm.amount} onChange={of('amount')} />
                            </div>
                            <div className="col-span-2">
                                <Label>Fecha del préstamo</Label>
                                <DatePicker value={owedForm.loan_date} onChange={v => setOwedForm(p => ({ ...p, loan_date: v }))} />
                            </div>
                            <div>
                                <Label>Último pago</Label>
                                <DatePicker value={owedForm.last_payment_date} onChange={v => setOwedForm(p => ({ ...p, last_payment_date: v }))} />
                            </div>
                            <div>
                                <Label>Se espera para</Label>
                                <DatePicker value={owedForm.expected_payment_date} onChange={v => setOwedForm(p => ({ ...p, expected_payment_date: v }))} />
                            </div>
                            <div className="col-span-2">
                                <Label>Notas</Label>
                                <textarea
                                    rows={3}
                                    placeholder="Detalles del cobro..."
                                    value={owedForm.notes}
                                    onChange={of('notes')}
                                    className="w-full text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg px-3 py-2 text-secondary-900 dark:text-white bg-white dark:bg-secondary-700 outline-none focus:ring-2 focus:ring-primary-300 resize-none"
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                {(isDebt ? debtTab === 'manual' : true) && (
                    <div className="px-6 py-4 border-t border-secondary-100 dark:border-secondary-700 flex gap-3 shrink-0">
                        <button
                            onClick={onClose}
                            className="flex-1 py-2.5 rounded-xl text-sm font-medium text-secondary-600 dark:text-secondary-300 border border-secondary-200 dark:border-secondary-600 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={isDebt ? handleSubmitDebt : handleSubmitOwed}
                            className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 transition-colors"
                        >
                            Guardar
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}

export default DebtDrawer
