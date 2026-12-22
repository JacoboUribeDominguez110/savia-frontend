import { useState, useEffect } from 'react'
import { ChevronDown, ChevronUp, Rows3, Split, X, Plus, Zap } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'

import Modal from '../../../components/shared/modal/Modal'
import { useCategorizationReview } from '../hooks/useCategorizationReview'
import { updateTransaction, splitTransaction } from '../api/transactions.api'
import { useToast } from '../../../hooks/useToast'
import { getDrafts, matchDraftItem } from '../../outings/api/outings.api'
import type { MerchantGroup, AnonymousTransfer } from '../types/transactions.types'
import type { DraftItem } from '../../outings/types/outings.types'
import type { RootState } from '../../../store'

interface Props {
    groups: MerchantGroup[]
    anonymousTransfers?: AnonymousTransfer[]
    onClose: () => void
    onComplete: () => void
}

const formatCOP = (value: number) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value)

const parseBudget = (v: string) => v.startsWith('budget:') ? Number(v.slice(7)) : null
const parseDebt   = (v: string) => v.startsWith('debt:')   ? v.slice(5) : null
const parseGoal   = (v: string) => v.startsWith('goal:')   ? v.slice(5) : null

const AssignSelect = ({
    value,
    budgets,
    debts,
    activeGoals,
    archivedBudgets,
    onChange,
}: {
    value: string
    budgets: { id: string | number; name: string; type: string }[]
    debts: { id: string; name: string; creditor_name: string }[]
    activeGoals: { id: string; title: string }[]
    archivedBudgets: { id: number; name: string; type: string }[]
    onChange: (v: string) => void
}) => (
    <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full px-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-lg text-sm bg-white dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
    >
        <option value="">Sin asignación</option>
        {budgets.length > 0 && (
            <optgroup label="Presupuestos">
                {budgets.map(b => (
                    <option key={`budget:${b.id}`} value={`budget:${b.id}`}>
                        {b.name} ({b.type})
                    </option>
                ))}
            </optgroup>
        )}
        {debts.length > 0 && (
            <optgroup label="Deudas">
                {debts.map(d => (
                    <option key={`debt:${d.id}`} value={`debt:${d.id}`}>
                        {d.name} ({d.creditor_name})
                    </option>
                ))}
            </optgroup>
        )}
        {activeGoals.length > 0 && (
            <optgroup label="Objetivos">
                {activeGoals.map(g => (
                    <option key={`goal:${g.id}`} value={`goal:${g.id}`}>
                        {g.title}
                    </option>
                ))}
            </optgroup>
        )}
        {archivedBudgets.length > 0 && (
            <optgroup label="Presupuestos archivados">
                {archivedBudgets.map(b => (
                    <option key={`budget:${b.id}`} value={`budget:${b.id}`}>
                        {b.name} ({b.type === 'scheduled' ? 'Programado' : 'Variable'})
                    </option>
                ))}
            </optgroup>
        )}
    </select>
)

interface TransferPart {
    name: string
    valueStr: string
    assignValue: string
}

interface TransferForm {
    name: string
    assignValue: string
    isSplit: boolean
    parts: TransferPart[]
}

const initTransferForms = (transfers: AnonymousTransfer[]): Record<string, TransferForm> =>
    Object.fromEntries(transfers.map(t => [t.id, {
        name: '',
        assignValue: '',
        isSplit: false,
        parts: [
            { name: '', valueStr: String(t.value), assignValue: '' },
            { name: '', valueStr: '0', assignValue: '' },
        ],
    }]))

const TOLERANCE = 0.1

const findSuggestion = (transfer: AnonymousTransfer, drafts: DraftItem[]): DraftItem | null =>
    drafts.find(d =>
        d.date === transfer.date &&
        d.value !== null &&
        Math.abs(d.value - transfer.value) / (transfer.value || 1) <= TOLERANCE
    ) ?? null

const CategorizationReviewModal = ({ groups, anonymousTransfers = [], onClose, onComplete }: Props) => {
    const { t } = useTranslation()
    const { showSuccess, showError } = useToast()
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const { budgets, debts, activeGoals, archivedBudgets, assignments, setAssignment, desglosados, toggleDesglose, assignedCount, isLoading, handleApply } =
        useCategorizationReview(groups, () => { onComplete(); onClose() })

    const [transferForms, setTransferForms] = useState<Record<string, TransferForm>>(
        () => initTransferForms(anonymousTransfers)
    )
    const [isSaving, setIsSaving] = useState(false)
    const [reviewTab, setReviewTab] = useState<'transfers' | 'groups'>('transfers')
    const [drafts, setDrafts] = useState<DraftItem[]>([])
    const [matchedDrafts, setMatchedDrafts] = useState<Record<string, string>>({})

    // Split state for individual transactions in desglose mode
    const [groupSplits, setGroupSplits] = useState<Record<string, { isSplit: boolean; parts: TransferPart[] }>>({})

    const toggleGroupSplit = (transactionId: string, value: number, groupKey?: string) => {
        setGroupSplits(prev => {
            const current = prev[transactionId]
            if (current?.isSplit) {
                return { ...prev, [transactionId]: { isSplit: false, parts: [] } }
            }
            return {
                ...prev,
                [transactionId]: {
                    isSplit: true,
                    parts: [
                        { name: '', valueStr: String(value), assignValue: '' },
                        { name: '', valueStr: '0', assignValue: '' },
                    ],
                },
            }
        })
        setAssignment(transactionId, 'value', '')
        if (groupKey) setAssignment(groupKey, 'value', '')
    }

    const updateGroupSplitPart = (tId: string, partIdx: number, field: keyof TransferPart, value: string) => {
        setGroupSplits(prev => {
            const parts = [...prev[tId].parts]
            parts[partIdx] = { ...parts[partIdx], [field]: value }
            return { ...prev, [tId]: { ...prev[tId], parts } }
        })
    }

    const addGroupSplitPart = (tId: string) => {
        setGroupSplits(prev => ({
            ...prev,
            [tId]: { ...prev[tId], parts: [...prev[tId].parts, { name: '', valueStr: '0', assignValue: '' }] },
        }))
    }

    const removeGroupSplitPart = (tId: string, partIdx: number) => {
        setGroupSplits(prev => {
            const parts = prev[tId].parts.filter((_, i) => i !== partIdx)
            return { ...prev, [tId]: { ...prev[tId], parts } }
        })
    }

    const isGroupSplitValid = (value: number, parts: TransferPart[]) => {
        const allFilled = parts.every(p => p.name.trim() && p.assignValue && (parseFloat(p.valueStr) || 0) > 0)
        const used = parts.reduce((s, p) => s + (parseFloat(p.valueStr) || 0), 0)
        return allFilled && Math.abs(value - used) < 1
    }

    const groupSplitReadyCount = Object.entries(groupSplits)
        .filter(([tId, s]) => {
            if (!s.isSplit) return false
            const group = groups.find(g => g.transactions.some(t => t.id === tId))
            const t = group?.transactions.find(tr => tr.id === tId)
            return t ? isGroupSplitValid(t.value, s.parts) : false
        }).length

    useEffect(() => {
        if (!userId || anonymousTransfers.length === 0) return
        getDrafts(userId).then(r => setDrafts(r.data)).catch(() => {})
    }, [userId, anonymousTransfers.length])

    const applyDraftSuggestion = (transferId: string, draft: DraftItem) => {
        setTransferField(transferId, 'name', draft.name)
        setMatchedDrafts(prev => ({ ...prev, [transferId]: draft.id }))
    }

    const setTransferField = (id: string, field: keyof Pick<TransferForm, 'name' | 'assignValue'>, value: string) => {
        setTransferForms(prev => ({ ...prev, [id]: { ...prev[id], [field]: value } }))
    }

    const toggleSplit = (id: string, transfer: AnonymousTransfer) => {
        setTransferForms(prev => {
            const form = prev[id]
            if (form.isSplit) {
                return { ...prev, [id]: { ...form, isSplit: false, parts: [
                    { name: '', valueStr: String(transfer.value), assignValue: '' },
                    { name: '', valueStr: '0', assignValue: '' },
                ]}}
            }
            return { ...prev, [id]: { ...form, isSplit: true, parts: [
                { name: '', valueStr: String(transfer.value), assignValue: '' },
                { name: '', valueStr: '0', assignValue: '' },
            ]}}
        })
    }

    const updatePart = (id: string, partIdx: number, field: keyof TransferPart, value: string) => {
        setTransferForms(prev => {
            const parts = [...prev[id].parts]
            parts[partIdx] = { ...parts[partIdx], [field]: value }
            return { ...prev, [id]: { ...prev[id], parts } }
        })
    }

    const addPart = (id: string) => {
        setTransferForms(prev => ({
            ...prev,
            [id]: { ...prev[id], parts: [...prev[id].parts, { name: '', valueStr: '0', assignValue: '' }] },
        }))
    }

    const removePart = (id: string, partIdx: number) => {
        setTransferForms(prev => {
            const parts = prev[id].parts.filter((_, i) => i !== partIdx)
            return { ...prev, [id]: { ...prev[id], parts } }
        })
    }

    const getRemaining = (transfer: AnonymousTransfer, parts: TransferPart[]) => {
        const used = parts.reduce((s, p) => s + (parseFloat(p.valueStr) || 0), 0)
        return transfer.value - used
    }

    const isSplitValid = (transfer: AnonymousTransfer, parts: TransferPart[]) => {
        const allFilled = parts.every(p => p.name.trim() && p.assignValue && (parseFloat(p.valueStr) || 0) > 0)
        const remaining = Math.abs(getRemaining(transfer, parts))
        return allFilled && remaining < 1
    }

    const transferReadyCount = anonymousTransfers.filter(t => {
        const form = transferForms[t.id]
        if (!form) return false
        if (form.isSplit) return isSplitValid(t, form.parts)
        return form.name.trim() !== '' && form.assignValue !== ''
    }).length

    const totalCount = transferReadyCount + assignedCount + groupSplitReadyCount

    const handleSaveAll = async () => {
        if (isSaving || isLoading) return
        setIsSaving(true)
        let anonymousOk = true
        try {
            for (const transfer of anonymousTransfers) {
                const form = transferForms[transfer.id]
                if (!form) continue

                if (form.isSplit) {
                    if (!isSplitValid(transfer, form.parts)) continue
                    await splitTransaction(transfer.id, form.parts.map(p => ({
                        name: p.name.trim(),
                        value: parseFloat(p.valueStr),
                        budget_id: parseBudget(p.assignValue),
                    })))
                } else {
                    const name = form.name.trim()
                    if (!name || !form.assignValue) continue
                    await updateTransaction(transfer.id, {
                        name,
                        budget_id: parseBudget(form.assignValue),
                        debt_id: parseDebt(form.assignValue),
                        goal_id: parseGoal(form.assignValue),
                    })
                    if (matchedDrafts[transfer.id]) {
                        await matchDraftItem(matchedDrafts[transfer.id], transfer.id).catch(() => {})
                    }
                }
            }
            if (transferReadyCount > 0) showSuccess('Guardado', `${transferReadyCount} transferencias identificadas`)
        } catch {
            showError('Error', 'No se pudieron guardar las transferencias')
            anonymousOk = false
        } finally {
            setIsSaving(false)
        }

        if (!anonymousOk) return

        // Process splits for individual desglosed group transactions
        let groupSplitCount = 0
        try {
            setIsSaving(true)
            for (const group of groups) {
                for (const t of group.transactions) {
                    const splitState = groupSplits[t.id]
                    if (!splitState?.isSplit) continue
                    if (!isGroupSplitValid(t.value, splitState.parts)) continue
                    await splitTransaction(t.id, splitState.parts.map(p => ({
                        name: p.name.trim(),
                        value: parseFloat(p.valueStr),
                        budget_id: parseBudget(p.assignValue),
                    })))
                    groupSplitCount++
                }
            }
            if (groupSplitCount > 0) showSuccess('Guardado', `${groupSplitCount} ${groupSplitCount === 1 ? 'transacción dividida' : 'transacciones divididas'}`)
        } catch {
            showError('Error', 'No se pudieron dividir algunas transacciones')
        } finally {
            setIsSaving(false)
        }

        await handleApply()
    }

    const totalTransactions = groups.reduce((s, g) => s + g.count, 0)
    const hasAnonymous = anonymousTransfers.length > 0
    const hasGroups = groups.length > 0

    return (
        <Modal isOpen title="Revisar importación" onClose={onClose} size="lg">
            <div className="flex flex-col max-h-[72vh] overflow-hidden gap-4">

                <div className="flex flex-col gap-4 flex-1 min-h-0">

                {hasAnonymous && hasGroups && (
                    <div className="flex items-center gap-1 p-1 bg-secondary-100 dark:bg-secondary-700 rounded-xl shrink-0">
                        <button
                            type="button"
                            onClick={() => setReviewTab('transfers')}
                            className={`flex flex-1 items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-lg transition-all ${reviewTab === 'transfers' ? 'bg-white dark:bg-secondary-600 text-secondary-900 dark:text-white shadow-sm' : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700'}`}
                        >
                            <Split size={12} />
                            Transferencias ({anonymousTransfers.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setReviewTab('groups')}
                            className={`flex flex-1 items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-lg transition-all ${reviewTab === 'groups' ? 'bg-white dark:bg-secondary-600 text-secondary-900 dark:text-white shadow-sm' : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700'}`}
                        >
                            <Rows3 size={12} />
                            Sin presupuesto ({totalTransactions})
                        </button>
                    </div>
                )}

                {hasAnonymous && (!hasGroups || reviewTab === 'transfers') && (
                    <div className="flex flex-col gap-2 shrink-0">
                        {!hasGroups && (
                            <div className="flex items-center gap-2">
                                <Split size={14} className="text-amber-500" />
                                <p className="text-sm font-medium text-secondary-700 dark:text-secondary-300">
                                    Transferencias sin identificar ({anonymousTransfers.length})
                                </p>
                            </div>
                        )}

                        <div className="space-y-3 max-h-[52vh] overflow-y-auto pr-1">
                            {anonymousTransfers.map(transfer => {
                                const form = transferForms[transfer.id]
                                const dateLabel = new Date(transfer.date + 'T00:00:00').toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })
                                const remaining = form?.isSplit ? getRemaining(transfer, form.parts) : 0
                                const splitOk = form?.isSplit ? isSplitValid(transfer, form.parts) : false

                                return (
                                    <div key={transfer.id} className="border border-amber-200 dark:border-amber-800/50 rounded-xl overflow-hidden">
                                        <div className="px-3 pt-3 pb-2 space-y-2">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="text-xs text-secondary-500 dark:text-secondary-400">
                                                    {dateLabel} · <span className="font-medium text-secondary-700 dark:text-secondary-200">{formatCOP(transfer.value)}</span>
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => toggleSplit(transfer.id, transfer)}
                                                    className={`flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg border transition-colors ${
                                                        form?.isSplit
                                                            ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-400'
                                                            : 'border-secondary-200 dark:border-secondary-600 text-secondary-500 dark:text-secondary-400 hover:border-secondary-300 dark:hover:border-secondary-500'
                                                    }`}
                                                >
                                                    <Split size={11} />
                                                    {form?.isSplit ? 'Cancelar split' : 'Dividir'}
                                                </button>
                                            </div>

                                            {!form?.isSplit && (() => {
                                                const suggestion = findSuggestion(transfer, drafts)
                                                const isApplied = !!matchedDrafts[transfer.id]
                                                return (
                                                <>
                                                    {suggestion && !isApplied && (
                                                        <button
                                                            type="button"
                                                            onClick={() => applyDraftSuggestion(transfer.id, suggestion)}
                                                            className="w-full flex items-center gap-2 px-3 py-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50 rounded-lg text-xs text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors text-left"
                                                        >
                                                            <Zap size={12} className="shrink-0 text-amber-500" />
                                                            <span className="flex-1 truncate">¿Fue esto? → <span className="font-medium">{suggestion.name}</span>{suggestion.value !== null ? ` · ${formatCOP(suggestion.value)}` : ''}</span>
                                                        </button>
                                                    )}
                                                    {isApplied && (
                                                        <div className="flex items-center gap-2 px-3 py-1.5 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-700/50 rounded-lg text-xs text-primary-700 dark:text-primary-400">
                                                            <Zap size={12} className="text-primary-500" />
                                                            <span>Borrador vinculado</span>
                                                            <button
                                                                type="button"
                                                                onClick={() => setMatchedDrafts(prev => { const n = { ...prev }; delete n[transfer.id]; return n })}
                                                                className="ml-auto text-secondary-400 hover:text-secondary-600"
                                                            >
                                                                <X size={12} />
                                                            </button>
                                                        </div>
                                                    )}
                                                    <input
                                                        type="text"
                                                        placeholder="¿Qué fue esto?"
                                                        value={form?.name ?? ''}
                                                        onChange={e => setTransferField(transfer.id, 'name', e.target.value)}
                                                        className="w-full px-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-lg text-sm bg-white dark:bg-secondary-700 text-secondary-800 dark:text-secondary-200 placeholder-secondary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                                    />
                                                    <AssignSelect
                                                        value={form?.assignValue ?? ''}
                                                        budgets={budgets}
                                                        debts={debts}
                                                        activeGoals={activeGoals}
                                                        archivedBudgets={archivedBudgets}
                                                        onChange={v => setTransferField(transfer.id, 'assignValue', v)}
                                                    />
                                                </>
                                                )
                                            })()}
                                        </div>

                                        {form?.isSplit && (
                                            <div className="border-t border-amber-100 dark:border-amber-800/30 px-3 py-2 space-y-2 bg-amber-50/40 dark:bg-amber-900/10">
                                                {form.parts.map((part, idx) => (
                                                    <div key={idx} className="flex items-center gap-2">
                                                        <input
                                                            type="text"
                                                            placeholder="¿Qué fue?"
                                                            value={part.name}
                                                            onChange={e => updatePart(transfer.id, idx, 'name', e.target.value)}
                                                            className="flex-1 px-2 py-1.5 border border-secondary-200 dark:border-secondary-600 rounded-lg text-xs bg-white dark:bg-secondary-700 text-secondary-800 dark:text-secondary-200 placeholder-secondary-400 focus:outline-none focus:ring-1 focus:ring-primary-500"
                                                        />
                                                        <input
                                                            type="number"
                                                            value={part.valueStr}
                                                            onChange={e => updatePart(transfer.id, idx, 'valueStr', e.target.value)}
                                                            className="w-24 px-2 py-1.5 border border-secondary-200 dark:border-secondary-600 rounded-lg text-xs bg-white dark:bg-secondary-700 text-secondary-800 dark:text-secondary-200 focus:outline-none focus:ring-1 focus:ring-primary-500"
                                                        />
                                                        <select
                                                            value={part.assignValue}
                                                            onChange={e => updatePart(transfer.id, idx, 'assignValue', e.target.value)}
                                                            className="flex-1 px-2 py-1.5 border border-secondary-200 dark:border-secondary-600 rounded-lg text-xs bg-white dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200 focus:outline-none focus:ring-1 focus:ring-primary-500"
                                                        >
                                                            <option value="">Sin asignación</option>
                                                            {budgets.map(b => (
                                                                <option key={`budget:${b.id}`} value={`budget:${b.id}`}>{b.name}</option>
                                                            ))}
                                                            {archivedBudgets.map(b => (
                                                                <option key={`budget:${b.id}`} value={`budget:${b.id}`}>{b.name}</option>
                                                            ))}
                                                        </select>
                                                        {form.parts.length > 2 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => removePart(transfer.id, idx)}
                                                                className="p-1 text-secondary-400 hover:text-red-500 transition-colors"
                                                            >
                                                                <X size={14} />
                                                            </button>
                                                        )}
                                                    </div>
                                                ))}

                                                <div className="flex items-center justify-between pt-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => addPart(transfer.id)}
                                                        className="flex items-center gap-1 text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
                                                    >
                                                        <Plus size={12} />
                                                        Agregar parte
                                                    </button>
                                                    <span className={`text-xs font-medium ${splitOk ? 'text-primary-600 dark:text-primary-400' : Math.abs(remaining) < 1 ? 'text-primary-600' : 'text-amber-600 dark:text-amber-400'}`}>
                                                        {splitOk ? '✓ Listo' : `Restante: ${formatCOP(remaining)}`}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}

                {!hasAnonymous && hasGroups && (
                    <p className="text-sm text-secondary-500">
                        {totalTransactions} {totalTransactions === 1 ? 'transacción' : 'transacciones'} de{' '}
                        {groups.length} {groups.length === 1 ? 'comercio' : 'comercios'} sin presupuesto asignado.
                    </p>
                )}

                {hasGroups && (!hasAnonymous || reviewTab === 'groups') && (
                    <div className="space-y-3 max-h-[52vh] overflow-y-auto pr-1">
                        {groups.map(group => {
                            const isDesglosado = desglosados.has(group.merchant_name)
                            const groupTotal = group.transactions.reduce((s, t) => s + t.value, 0)
                            const singleTx = group.count === 1 ? group.transactions[0] : null
                            const singleTxSplit = singleTx ? (groupSplits[singleTx.id] ?? null) : null
                            const isSingleSplit = singleTxSplit?.isSplit ?? false

                            return (
                                <div key={group.merchant_name} className="border border-secondary-100 dark:border-secondary-700 rounded-xl overflow-hidden">
                                    <div className="p-3 space-y-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">{group.merchant_name}</p>
                                                <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">
                                                    {formatCOP(groupTotal)} · {group.count} {group.count === 1 ? 'transacción' : 'transacciones'}
                                                    {group.count === 1 && group.transactions[0] && (
                                                        <> · {new Date(group.transactions[0].date + 'T00:00:00').toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })}</>
                                                    )}
                                                </p>
                                            </div>
                                            {group.count > 1 ? (
                                                <button
                                                    type="button"
                                                    onClick={() => toggleDesglose(group.merchant_name)}
                                                    title={isDesglosado ? 'Agrupar' : 'Desglosar'}
                                                    className="shrink-0 flex items-center gap-1 px-2 py-1 text-xs text-secondary-500 dark:text-secondary-400 border border-secondary-200 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
                                                >
                                                    <Rows3 size={12} />
                                                    {isDesglosado ? (
                                                        <><ChevronUp size={12} /> Agrupar</>
                                                    ) : (
                                                        <><ChevronDown size={12} /> Desglosar</>
                                                    )}
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => toggleGroupSplit(singleTx!.id, singleTx!.value, group.merchant_name)}
                                                    className={`shrink-0 flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg border transition-colors ${
                                                        isSingleSplit
                                                            ? 'border-primary-300 bg-primary-50 text-primary-700 dark:border-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                                                            : 'border-secondary-200 dark:border-secondary-600 text-secondary-500 dark:text-secondary-400 hover:border-secondary-300 dark:hover:border-secondary-500'
                                                    }`}
                                                >
                                                    <Split size={11} />
                                                    {isSingleSplit ? 'Cancelar' : 'Dividir'}
                                                </button>
                                            )}
                                        </div>

                                        {!isDesglosado && !isSingleSplit && (
                                            <>
                                                <AssignSelect
                                                    value={assignments[group.merchant_name]?.value ?? ''}
                                                    budgets={budgets}
                                                    debts={debts}
                                                    activeGoals={activeGoals}
                                                    archivedBudgets={archivedBudgets}
                                                    onChange={v => setAssignment(group.merchant_name, 'value', v)}
                                                />
                                                {assignments[group.merchant_name]?.value.startsWith('budget:') && (
                                                    <label className="flex items-center gap-2 cursor-pointer select-none">
                                                        <input
                                                            type="checkbox"
                                                            checked={assignments[group.merchant_name].save_rule}
                                                            onChange={e => setAssignment(group.merchant_name, 'save_rule', e.target.checked)}
                                                            className="rounded accent-primary-500"
                                                        />
                                                        <span className="text-xs text-secondary-500 dark:text-secondary-400">Recordar para próximas importaciones</span>
                                                    </label>
                                                )}
                                            </>
                                        )}

                                        {!isDesglosado && isSingleSplit && singleTxSplit && singleTx && (() => {
                                            const splitOk = isGroupSplitValid(singleTx.value, singleTxSplit.parts)
                                            const remaining = singleTx.value - singleTxSplit.parts.reduce((s, p) => s + (parseFloat(p.valueStr) || 0), 0)
                                            return (
                                                <div className="space-y-2">
                                                    {singleTxSplit.parts.map((part, idx) => (
                                                        <div key={idx} className="flex items-center gap-2">
                                                            <input
                                                                type="text"
                                                                placeholder="¿Qué fue?"
                                                                value={part.name}
                                                                onChange={e => updateGroupSplitPart(singleTx.id, idx, 'name', e.target.value)}
                                                                className="flex-1 px-2 py-1.5 border border-secondary-200 dark:border-secondary-600 rounded-lg text-xs bg-white dark:bg-secondary-700 text-secondary-800 dark:text-secondary-200 placeholder-secondary-400 focus:outline-none focus:ring-1 focus:ring-primary-500"
                                                            />
                                                            <input
                                                                type="number"
                                                                value={part.valueStr}
                                                                onChange={e => updateGroupSplitPart(singleTx.id, idx, 'valueStr', e.target.value)}
                                                                className="w-24 px-2 py-1.5 border border-secondary-200 dark:border-secondary-600 rounded-lg text-xs bg-white dark:bg-secondary-700 text-secondary-800 dark:text-secondary-200 focus:outline-none focus:ring-1 focus:ring-primary-500"
                                                            />
                                                            <select
                                                                value={part.assignValue}
                                                                onChange={e => updateGroupSplitPart(singleTx.id, idx, 'assignValue', e.target.value)}
                                                                className="flex-1 px-2 py-1.5 border border-secondary-200 dark:border-secondary-600 rounded-lg text-xs bg-white dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200 focus:outline-none focus:ring-1 focus:ring-primary-500"
                                                            >
                                                                <option value="">Sin asignación</option>
                                                                {budgets.map(b => (
                                                                    <option key={`budget:${b.id}`} value={`budget:${b.id}`}>{b.name}</option>
                                                                ))}
                                                                {archivedBudgets.map(b => (
                                                                    <option key={`budget:${b.id}`} value={`budget:${b.id}`}>{b.name}</option>
                                                                ))}
                                                            </select>
                                                            {singleTxSplit.parts.length > 2 && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => removeGroupSplitPart(singleTx.id, idx)}
                                                                    className="p-1 text-secondary-400 hover:text-red-500 transition-colors"
                                                                >
                                                                    <X size={14} />
                                                                </button>
                                                            )}
                                                        </div>
                                                    ))}
                                                    <div className="flex items-center justify-between pt-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => addGroupSplitPart(singleTx.id)}
                                                            className="flex items-center gap-1 text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
                                                        >
                                                            <Plus size={12} />
                                                            Agregar parte
                                                        </button>
                                                        <span className={`text-xs font-medium ${splitOk ? 'text-primary-600 dark:text-primary-400' : 'text-secondary-500 dark:text-secondary-400'}`}>
                                                            {splitOk ? '✓ Listo' : `Restante: ${formatCOP(remaining)}`}
                                                        </span>
                                                    </div>
                                                </div>
                                            )
                                        })()}
                                    </div>

                                    {isDesglosado && (
                                        <div className="border-t border-secondary-100 dark:border-secondary-700 divide-y divide-secondary-50 dark:divide-secondary-700">
                                            {group.transactions.map(t => {
                                                const splitState = groupSplits[t.id]
                                                const isSplitMode = splitState?.isSplit ?? false
                                                const splitOk = isSplitMode ? isGroupSplitValid(t.value, splitState.parts) : false
                                                const remaining = isSplitMode
                                                    ? t.value - splitState.parts.reduce((s, p) => s + (parseFloat(p.valueStr) || 0), 0)
                                                    : 0

                                                return (
                                                    <div key={t.id} className="bg-secondary-50/40 dark:bg-secondary-700/30">
                                                        <div className="px-3 py-2 space-y-1.5">
                                                            <div className="flex items-center justify-between gap-2 text-xs text-secondary-500 dark:text-secondary-400">
                                                                <span>{new Date(t.date + 'T00:00:00').toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                                                                <div className="flex items-center gap-2">
                                                                    <span className="font-medium text-secondary-700 dark:text-secondary-300">{formatCOP(t.value)}</span>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => toggleGroupSplit(t.id, t.value)}
                                                                        className={`flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg border transition-colors ${
                                                                            isSplitMode
                                                                                ? 'border-primary-300 bg-primary-50 text-primary-700 dark:border-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                                                                                : 'border-secondary-200 dark:border-secondary-600 text-secondary-500 dark:text-secondary-400 hover:border-secondary-300 dark:hover:border-secondary-500'
                                                                        }`}
                                                                    >
                                                                        <Split size={11} />
                                                                        {isSplitMode ? 'Cancelar' : 'Dividir'}
                                                                    </button>
                                                                </div>
                                                            </div>
                                                            {!isSplitMode && (
                                                                <AssignSelect
                                                                    value={assignments[t.id]?.value ?? ''}
                                                                    budgets={budgets}
                                                                    debts={debts}
                                                                    activeGoals={activeGoals}
                                                                    archivedBudgets={archivedBudgets}
                                                                    onChange={v => setAssignment(t.id, 'value', v)}
                                                                />
                                                            )}
                                                        </div>

                                                        {isSplitMode && (
                                                            <div className="border-t border-secondary-100 dark:border-secondary-700/50 px-3 py-2 space-y-2 bg-primary-50/30 dark:bg-primary-900/10">
                                                                {splitState.parts.map((part, idx) => (
                                                                    <div key={idx} className="flex items-center gap-2">
                                                                        <input
                                                                            type="text"
                                                                            placeholder="¿Qué fue?"
                                                                            value={part.name}
                                                                            onChange={e => updateGroupSplitPart(t.id, idx, 'name', e.target.value)}
                                                                            className="flex-1 px-2 py-1.5 border border-secondary-200 dark:border-secondary-600 rounded-lg text-xs bg-white dark:bg-secondary-700 text-secondary-800 dark:text-secondary-200 placeholder-secondary-400 focus:outline-none focus:ring-1 focus:ring-primary-500"
                                                                        />
                                                                        <input
                                                                            type="number"
                                                                            value={part.valueStr}
                                                                            onChange={e => updateGroupSplitPart(t.id, idx, 'valueStr', e.target.value)}
                                                                            className="w-24 px-2 py-1.5 border border-secondary-200 dark:border-secondary-600 rounded-lg text-xs bg-white dark:bg-secondary-700 text-secondary-800 dark:text-secondary-200 focus:outline-none focus:ring-1 focus:ring-primary-500"
                                                                        />
                                                                        <select
                                                                            value={part.assignValue}
                                                                            onChange={e => updateGroupSplitPart(t.id, idx, 'assignValue', e.target.value)}
                                                                            className="flex-1 px-2 py-1.5 border border-secondary-200 dark:border-secondary-600 rounded-lg text-xs bg-white dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200 focus:outline-none focus:ring-1 focus:ring-primary-500"
                                                                        >
                                                                            <option value="">Sin asignación</option>
                                                                            {budgets.map(b => (
                                                                                <option key={`budget:${b.id}`} value={`budget:${b.id}`}>{b.name}</option>
                                                                            ))}
                                                                            {archivedBudgets.map(b => (
                                                                                <option key={`budget:${b.id}`} value={`budget:${b.id}`}>{b.name}</option>
                                                                            ))}
                                                                        </select>
                                                                        {splitState.parts.length > 2 && (
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => removeGroupSplitPart(t.id, idx)}
                                                                                className="p-1 text-secondary-400 hover:text-red-500 transition-colors"
                                                                            >
                                                                                <X size={14} />
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                ))}
                                                                <div className="flex items-center justify-between pt-1">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => addGroupSplitPart(t.id)}
                                                                        className="flex items-center gap-1 text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
                                                                    >
                                                                        <Plus size={12} />
                                                                        Agregar parte
                                                                    </button>
                                                                    <span className={`text-xs font-medium ${splitOk ? 'text-primary-600 dark:text-primary-400' : 'text-secondary-500 dark:text-secondary-400'}`}>
                                                                        {splitOk ? '✓ Listo' : `Restante: ${formatCOP(remaining)}`}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                )}

                </div>

                <div className="shrink-0 flex gap-3 pt-3 border-t border-secondary-100 dark:border-secondary-700">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 py-2.5 border border-secondary-200 dark:border-secondary-600 text-secondary-700 dark:text-secondary-300 font-medium rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-sm"
                    >
                        {t('common.cancel')}
                    </button>
                    <button
                        type="button"
                        onClick={handleSaveAll}
                        disabled={totalCount === 0 || isSaving || isLoading}
                        className="flex-1 py-2.5 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 active:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm"
                    >
                        {isSaving || isLoading ? 'Guardando...' : `Guardar${totalCount > 0 ? ` (${totalCount})` : ''}`}
                    </button>
                </div>
            </div>
        </Modal>
    )
}

export default CategorizationReviewModal
