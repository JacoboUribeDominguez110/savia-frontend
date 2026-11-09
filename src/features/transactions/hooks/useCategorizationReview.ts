import { useState } from 'react'
import { useSelector } from 'react-redux'

import { bulkCategorizeTransactions } from '../api/transactions.api'
import { useExpenses } from '../../expenses/hooks/useExpenses'
import { useToast } from '../../../hooks/useToast'
import type { MerchantGroup } from '../types/transactions.types'
import type { RootState } from '../../../store'

interface GroupAssignment {
    budget_id: string
    save_rule: boolean
}

export const useCategorizationReview = (groups: MerchantGroup[], onComplete: () => void) => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const { scheduledExpenses, variableExpenses } = useExpenses()
    const { showSuccess, showError } = useToast()

    const budgets = [
        ...scheduledExpenses.map(e => ({ id: e.id, name: e.name, type: 'Programado' as const })),
        ...variableExpenses.map(e => ({ id: e.id, name: e.name, type: 'Variable' as const })),
    ]

    const [assignments, setAssignments] = useState<Record<string, GroupAssignment>>(
        () => Object.fromEntries(groups.map(g => [g.merchant_name, { budget_id: '', save_rule: false }]))
    )
    const [desglosados, setDesglosados] = useState<Set<string>>(new Set())
    const [isLoading, setIsLoading] = useState(false)

    const setAssignment = (key: string, field: keyof GroupAssignment, value: string | boolean) => {
        setAssignments(prev => ({
            ...prev,
            [key]: { ...(prev[key] ?? { budget_id: '', save_rule: false }), [field]: value },
        }))
    }

    const toggleDesglose = (merchantName: string) => {
        setDesglosados(prev => {
            const next = new Set(prev)
            if (next.has(merchantName)) {
                next.delete(merchantName)
                // remove per-transaction keys, restore group key
                setAssignments(prev2 => {
                    const next2 = { ...prev2 }
                    const group = groups.find(g => g.merchant_name === merchantName)
                    group?.transactions.forEach(t => { delete next2[t.id] })
                    next2[merchantName] = { budget_id: '', save_rule: false }
                    return next2
                })
            } else {
                next.add(merchantName)
                // remove group key, add per-transaction keys
                setAssignments(prev2 => {
                    const next2 = { ...prev2 }
                    delete next2[merchantName]
                    const group = groups.find(g => g.merchant_name === merchantName)
                    group?.transactions.forEach(t => {
                        next2[t.id] = { budget_id: '', save_rule: false }
                    })
                    return next2
                })
            }
            return next
        })
    }

    const assignedCount = Object.values(assignments).filter(a => a.budget_id !== '').length

    const handleApply = async () => {
        const toApply: { transaction_ids: string[]; budget_id: number; keyword: string; save_rule: boolean }[] = []

        for (const group of groups) {
            if (desglosados.has(group.merchant_name)) {
                // individual assignments
                for (const t of group.transactions) {
                    const a = assignments[t.id]
                    if (a?.budget_id) {
                        toApply.push({
                            transaction_ids: [t.id],
                            budget_id: Number(a.budget_id),
                            keyword: group.merchant_name,
                            save_rule: false,
                        })
                    }
                }
            } else {
                const a = assignments[group.merchant_name]
                if (a?.budget_id) {
                    toApply.push({
                        transaction_ids: group.transaction_ids,
                        budget_id: Number(a.budget_id),
                        keyword: group.merchant_name,
                        save_rule: a.save_rule,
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

    return { budgets, assignments, setAssignment, desglosados, toggleDesglose, assignedCount, isLoading, handleApply }
}
