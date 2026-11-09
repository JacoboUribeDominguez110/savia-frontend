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
    const [isLoading, setIsLoading] = useState(false)

    const setAssignment = (merchantName: string, field: keyof GroupAssignment, value: string | boolean) => {
        setAssignments(prev => ({
            ...prev,
            [merchantName]: { ...prev[merchantName], [field]: value },
        }))
    }

    const assignedCount = Object.values(assignments).filter(a => a.budget_id !== '').length

    const handleApply = async () => {
        const toApply = groups
            .filter(g => assignments[g.merchant_name]?.budget_id !== '')
            .map(g => ({
                transaction_ids: g.transaction_ids,
                budget_id: Number(assignments[g.merchant_name].budget_id),
                keyword: g.merchant_name,
                save_rule: assignments[g.merchant_name].save_rule,
            }))

        if (toApply.length === 0) {
            onComplete()
            return
        }

        setIsLoading(true)
        try {
            await bulkCategorizeTransactions(userId, toApply)
            showSuccess('Categorizado', `${toApply.reduce((s, a) => s + a.transaction_ids.length, 0)} transacciones asignadas`)
            onComplete()
        } catch {
            showError('Error', 'No se pudo categorizar las transacciones')
        } finally {
            setIsLoading(false)
        }
    }

    return { budgets, assignments, setAssignment, assignedCount, isLoading, handleApply }
}
