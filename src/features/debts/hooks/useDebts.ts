import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'

import {
  fetchAllDebts,
  fetchArchivedOwedItems,
  fetchArchivedDebts,
  createDebt as apiCreateDebt,
  updateDebt as apiUpdateDebt,
  deleteDebt as apiDeleteDebt,
  createOwedItem as apiCreateOwed,
  updateOwedItem as apiUpdateOwed,
  markOwedItemPaid as apiMarkPaid,
  deleteOwedItem as apiDeleteOwed,
  batchArchiveResolvedOwed,
  updateDebtBalanceAdjustment as apiUpdateBalanceAdjustment,
} from '../api/debts.api'

import type { RootState } from '../../../store'
import type { Debt, OwedItem } from '../types/debts.types'
import type { AllDebtsResponse, CreateDebtPayload, UpdateDebtPayload, CreateOwedPayload, UpdateOwedPayload } from '../api/debts.api'
import type { ApiResponse } from '../../../types/api'

const DEBTS_KEY = (userId: string) => ['debts', userId] as const

const setDebtsCache = (
  queryClient: ReturnType<typeof useQueryClient>,
  userId: string,
  updater: (old: AllDebtsResponse) => AllDebtsResponse,
) => {
  queryClient.setQueryData<ApiResponse<AllDebtsResponse>>(
    DEBTS_KEY(userId),
    (old) => {
      if (!old) return old
      return { ...old, data: updater(old.data) }
    },
  )
}

export const useDebts = () => {
  const userId = useSelector((state: RootState) => state.shared.user_id)
  const queryClient = useQueryClient()
  const [archivedOwedItems, setArchivedOwedItems] = useState<OwedItem[]>([])
  const [archivedDebts, setArchivedDebts] = useState<Debt[]>([])

  const { data, isLoading, error } = useQuery({
    queryKey: DEBTS_KEY(userId),
    queryFn: () => fetchAllDebts(),
    select: (res) => res.data,
    staleTime: 2 * 60 * 1000,
  })

  const debts: Debt[] = data?.debts ?? []
  const owedItems: OwedItem[] = data?.owedItems ?? []

  const addDebt = async (debt: Omit<Debt, 'id' | 'created_at' | 'updated_at'>) => {
    const payload: CreateDebtPayload = {
      name: debt.name,
      creditor_name: debt.creditor_name,
      category: debt.category,
      original_value: debt.original_value,
      current_value: debt.current_value,
      monthly_payment: debt.monthly_payment,
      interest_rate: debt.interest_rate,
      payment_frequency: debt.payment_frequency,
      start_date: debt.start_date || undefined,
      end_date: debt.end_date || undefined,
      due_date: debt.due_date || undefined,
      start_month: debt.start_month ?? null,
      linked_transaction_id: debt.linked_transaction_id ?? undefined,
      initial_balance: debt.initial_balance ?? undefined,
    }
    const res = await apiCreateDebt(payload)
    if (res.success) {
      setDebtsCache(queryClient, userId, (old) => ({
        ...old,
        debts: [...old.debts, res.data],
      }))
    }
  }

  const updateDebt = async (id: string, debt: Omit<Debt, 'id' | 'created_at' | 'updated_at'>) => {
    const payload: UpdateDebtPayload = {
      name: debt.name,
      creditor_name: debt.creditor_name,
      category: debt.category,
      original_value: debt.original_value,
      current_value: debt.current_value,
      monthly_payment: debt.monthly_payment,
      interest_rate: debt.interest_rate,
      payment_frequency: debt.payment_frequency,
      start_date: debt.start_date || undefined,
      end_date: debt.end_date || undefined,
      due_date: debt.due_date || undefined,
      start_month: debt.start_month ?? null,
      initial_balance: debt.initial_balance ?? undefined,
    }
    const res = await apiUpdateDebt(id, payload)
    if (res.success) {
      setDebtsCache(queryClient, userId, (old) => ({
        ...old,
        debts: old.debts.map((d) => (d.id === id ? res.data : d)),
      }))
    }
  }

  const removeDebt = async (id: string) => {
    await apiDeleteDebt(id)
    setDebtsCache(queryClient, userId, (old) => ({
      ...old,
      debts: old.debts.filter((d) => d.id !== id),
    }))
  }

  const addOwedItem = async (item: Omit<OwedItem, 'id' | 'created_at' | 'updated_at'>) => {
    const payload: CreateOwedPayload = {
      name: item.name,
      amount: item.amount,
      direction: item.direction,
      loan_date: item.loan_date ?? undefined,
      last_payment_date: item.last_payment_date ?? undefined,
      expected_payment_date: item.expected_payment_date ?? undefined,
      notes: item.notes || undefined,
      linked_user_id: item.linked_user_id ?? null,
    }
    const res = await apiCreateOwed(payload)
    if (res.success) {
      setDebtsCache(queryClient, userId, (old) => ({
        ...old,
        owedItems: [...old.owedItems, res.data],
      }))
    }
  }

  const updateOwedItem = async (id: string, item: Omit<OwedItem, 'id' | 'created_at' | 'updated_at'>) => {
    const payload: UpdateOwedPayload = {
      name: item.name,
      amount: item.amount,
      loan_date: item.loan_date ?? undefined,
      last_payment_date: item.last_payment_date ?? undefined,
      expected_payment_date: item.expected_payment_date ?? undefined,
      notes: item.notes || undefined,
      status: item.status,
      linked_user_id: item.linked_user_id ?? null,
    }
    const res = await apiUpdateOwed(id, payload)
    if (res.success) {
      setDebtsCache(queryClient, userId, (old) => ({
        ...old,
        owedItems: old.owedItems.map((o) => (o.id === id ? res.data : o)),
      }))
    }
  }

  const removeOwedItem = async (id: string) => {
    await apiDeleteOwed(id)
    setDebtsCache(queryClient, userId, (old) => ({
      ...old,
      owedItems: old.owedItems.filter((o) => o.id !== id),
    }))
  }

  const markOwedPaid = async (id: string) => {
    const res = await apiMarkPaid(id)
    if (res.success) {
      setDebtsCache(queryClient, userId, (old) => ({
        ...old,
        owedItems: old.owedItems.map((o) => (o.id === id ? res.data : o)),
      }))
    }
  }

  const loadArchivedOwed = async () => {
    try {
      const res = await fetchArchivedOwedItems()
      if (res.success) setArchivedOwedItems(res.data)
    } catch {
      /* keep empty */
    }
  }

  const archiveOwedItem = async (id: string) => {
    const item = owedItems.find((o) => o.id === id)
    if (!item) return
    setDebtsCache(queryClient, userId, (old) => ({
      ...old,
      owedItems: old.owedItems.filter((o) => o.id !== id),
    }))
    setArchivedOwedItems((prev) => [...prev, { ...item, is_archived: true }])
    await apiUpdateOwed(id, { is_archived: true })
  }

  const unarchiveOwedItem = async (id: string) => {
    setArchivedOwedItems((prev) => prev.filter((o) => o.id !== id))
    await apiUpdateOwed(id, { is_archived: false })
    queryClient.invalidateQueries({ queryKey: DEBTS_KEY(userId) })
  }

  const loadArchivedDebts = async () => {
    try {
      const res = await fetchArchivedDebts()
      if (res.success) setArchivedDebts(res.data)
    } catch {
      /* keep empty */
    }
  }

  const archiveDebt = async (id: string) => {
    const debt = debts.find((d) => d.id === id)
    if (!debt) return
    setDebtsCache(queryClient, userId, (old) => ({
      ...old,
      debts: old.debts.filter((d) => d.id !== id),
    }))
    setArchivedDebts((prev) => [...prev, { ...debt, is_archived: true }])
    await apiUpdateDebt(id, { is_archived: true })
  }

  const unarchiveDebt = async (id: string) => {
    setArchivedDebts((prev) => prev.filter((d) => d.id !== id))
    await apiUpdateDebt(id, { is_archived: false })
    queryClient.invalidateQueries({ queryKey: DEBTS_KEY(userId) })
  }

  const adjustDebtBalance = async (id: string, balance_adjustment: number) => {
    const res = await apiUpdateBalanceAdjustment(id, balance_adjustment)
    if (res.success) {
      setDebtsCache(queryClient, userId, (old) => ({
        ...old,
        debts: old.debts.map((d) => (d.id === id ? res.data : d)),
      }))
    }
  }

  const batchArchiveResolved = async () => {
    const res = await batchArchiveResolvedOwed()
    if (res.success) {
      setDebtsCache(queryClient, userId, (old) => ({
        ...old,
        owedItems: old.owedItems.filter((o) => o.status !== 'paid'),
      }))
    }
  }

  const totalDebt = debts.reduce((sum, d) => sum + (d.category === 'tarjeta' && d.calculated_balance != null ? d.calculated_balance : d.current_value), 0)
  const totalOwed = owedItems.filter((o) => o.status === 'pending' && o.direction !== 'borrowed').reduce((sum, o) => sum + o.amount, 0)
  const netBalance = totalOwed - totalDebt
  const monthlyPaymentTotal = debts.reduce((sum, d) => sum + d.monthly_payment, 0)

  return {
    debts,
    owedItems,
    archivedOwedItems,
    archivedDebts,
    isLoading,
    error,
    addDebt,
    updateDebt,
    removeDebt,
    addOwedItem,
    updateOwedItem,
    removeOwedItem,
    markOwedPaid,
    archiveOwedItem,
    unarchiveOwedItem,
    loadArchivedOwed,
    adjustDebtBalance,
    batchArchiveResolved,
    archiveDebt,
    unarchiveDebt,
    loadArchivedDebts,
    totalDebt,
    totalOwed,
    netBalance,
    monthlyPaymentTotal,
  }
}
