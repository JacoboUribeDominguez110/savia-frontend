import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'

import { bulkCategorizeTransactions } from '../api/transactions.api'
import { fetchArchivedBudgets } from '../../expenses/api/expenses.api'
import { useExpenses } from '../../expenses/hooks/useExpenses'
import { useDebts } from '../../debts/hooks/useDebts'
import { useGoals } from '../../goals/hooks/useGoals'
import { useToast } from '../../../hooks/useToast'
import type { MerchantGroup } from '../types/transactions.types'
import type { ArchivedBudget } from '../../expenses/api/expenses.api'
import type { RootState } from '../../../store'

interface GroupAssignment {
    value: string   // "budget:<id>" | "debt:<uuid>" | "goal:<uuid>" | ""
    save_rule: boolean
}

const parseBudget  = (value: string) => value.startsWith('budget:') ? Number(value.slice(7)) : null
const parseDebt    = (value: string) => value.startsWith('debt:')   ? value.slice(5) : null
const parseGoal    = (value: string) => value.startsWith('goal:')   ? value.slice(5) : null

export const useCategorizationReview = (groups: MerchantGroup[], onComplete: () => void) => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const { scheduledExpenses, variableExpenses } = useExpenses()
    const { debts } = useDebts()
    const { columns: goalColumns } = useGoals()
    const { showSuccess, showError } = useToast()

    const [archivedBudgets, setArchivedBudgets] = useState<ArchivedBudget[]>([])

    useEffect(() => {
        if (!userId) return
        fetchArchivedBudgets(userId)
            .then(res => { if (res.success) setArchivedBudgets(res.data) })
            .catch(() => { /* silent */ })
    }, [userId])

    const budgets = [
        ...scheduledExpenses.map(e => ({ id: e.id, name: e.name, type: 'Programado' as const })),
        ...variableExpenses.map(e => ({ id: e.id, name: e.name, type: 'Variable' as const })),
    ]

    const activeGoals = [
        ...goalColumns.short,
        ...goalColumns.medium,
        ...goalColumns.long,
    ].filter(g => g.isActive)

    const [assignments, setAssignments] = useState<Record<string, GroupAssignment>>(
        () => Object.fromEntries(groups.map(g => [g.merchant_name, { value: '', save_rule: false }]))
    )
    const [desglosados, setDesglosados] = useState<Set<string>>(new Set())
    const [isLoading, setIsLoading] = useState(false)

    const setAssignment = (key: string, field: keyof GroupAssignment, val: string | boolean) => {
        setAssignments(prev => ({
            ...prev,
            [key]: { ...(prev[key] ?? { value: '', save_rule: false }), [field]: val },
        }))
    }

    const toggleDesglose = (merchantName: string) => {
        setDesglosados(prev => {
            const next = new Set(prev)
            if (next.has(merchantName)) {
                next.delete(merchantName)
                setAssignments(prev2 => {
                    const next2 = { ...prev2 }
                    const group = groups.find(g => g.merchant_name === merchantName)
                    group?.transactions.forEach(t => { delete next2[t.id] })
                    next2[merchantName] = { value: '', save_rule: false }
                    return next2
                })
            } else {
                next.add(merchantName)
                setAssignments(prev2 => {
                    const next2 = { ...prev2 }
                    delete next2[merchantName]
                    const group = groups.find(g => g.merchant_name === merchantName)
                    group?.transactions.forEach(t => {
                        next2[t.id] = { value: '', save_rule: false }
                    })
                    return next2
                })
            }
            return next
        })
    }

    const assignedCount = Object.values(assignments).filter(a => a.value !== '').length

    const handleApply = async () => {
        const toApply: { transaction_ids: string[]; budget_id: number | null; debt_id: string | null; goal_id: string | null; keyword: string; save_rule: boolean }[] = []

        for (const group of groups) {
            if (desglosados.has(group.merchant_name)) {
                for (const t of group.transactions) {
                    const a = assignments[t.id]
                    if (a?.value) {
                        toApply.push({
                            transaction_ids: [t.id],
                            budget_id: parseBudget(a.value),
                            debt_id: parseDebt(a.value),
                            goal_id: parseGoal(a.value),
                            keyword: group.merchant_name,
                            save_rule: false,
                        })
                    }
                }
            } else {
                const a = assignments[group.merchant_name]
                if (a?.value) {
                    toApply.push({
                        transaction_ids: group.transaction_ids,
                        budget_id: parseBudget(a.value),
                        debt_id: parseDebt(a.value),
                        goal_id: parseGoal(a.value),
                        keyword: group.merchant_name,
                        save_rule: a.save_rule && a.value.startsWith('budget:'),
                    })
                }
            }
        }

        if (toApply.length === 0) {
            onComplete()
            return
        }

        setIsLoading(true)
        try {
            await bulkCategorizeTransactions(userId, toApply)
            const total = toApply.reduce((s, a) => s + a.transaction_ids.length, 0)
            showSuccess('Categorizado', `${total} transacciones asignadas`)
            onComplete()
        } catch {
            showError('Error', 'No se pudo categorizar las transacciones')
        } finally {
            setIsLoading(false)
        }
    }

    return {
        budgets,
        debts,
        activeGoals,
        archivedBudgets,
        assignments,
        setAssignment,
        desglosados,
        toggleDesglose,
        assignedCount,
        isLoading,
        handleApply,
    }
}
