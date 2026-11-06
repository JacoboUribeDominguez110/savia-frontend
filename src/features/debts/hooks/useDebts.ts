import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'

import {
  fetchAllDebts,
  createDebt as apiCreateDebt,
  updateDebt as apiUpdateDebt,
  deleteDebt as apiDeleteDebt,
  createOwedItem as apiCreateOwed,
  updateOwedItem as apiUpdateOwed,
  markOwedItemPaid as apiMarkPaid,
  deleteOwedItem as apiDeleteOwed,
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
      last_payment_date: item.last_payment_date ?? undefined,
      expected_payment_date: item.expected_payment_date ?? undefined,
      notes: item.notes || undefined,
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
      last_payment_date: item.last_payment_date ?? undefined,
      expected_payment_date: item.expected_payment_date ?? undefined,
      notes: item.notes || undefined,
      status: item.status,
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

  const totalDebt = debts.reduce((sum, d) => sum + d.current_value, 0)
  const totalOwed = owedItems.filter((o) => o.status === 'pending').reduce((sum, o) => sum + o.amount, 0)
  const netBalance = totalOwed - totalDebt
  const monthlyPaymentTotal = debts.reduce((sum, d) => sum + d.monthly_payment, 0)

  return {
    debts,
    owedItems,
    isLoading,
    error,
    addDebt,
    updateDebt,
    removeDebt,
    addOwedItem,
    updateOwedItem,
    removeOwedItem,
    markOwedPaid,
    totalDebt,
    totalOwed,
    netBalance,
    monthlyPaymentTotal,
  }
}
