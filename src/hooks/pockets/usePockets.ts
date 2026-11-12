import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'

import type { RootState } from '../../store'
import type { Pocket, PocketColor } from '../../data/pockets'
import { createPocket, deletePocket, renamePocket } from '../../services/pockets.services'
import { getPockets } from '../../features/dashboard/api/dashboard.api'

const CYCLE_COLORS: PocketColor[] = ['primary', 'accent', 'info', 'success']

let nextExpenseId = 100

interface UsePocketsResult {
  pockets: Pocket[]
  isLoading: boolean
  isModalOpen: boolean
  totalAll: number
  totalExpenses: number
  userId: string
  setIsModalOpen: (open: boolean) => void
  handleCreatePocket: (name: string, color: PocketColor) => Promise<void>
  handleDeletePocket: (id: string) => Promise<void>
  handleRenamePocket: (id: string, name: string) => Promise<void>
  handleAddExpense: (pocketId: string, name: string, amount: number) => void
  handleRemoveExpense: (pocketId: string, expenseId: number) => void
  refetchPockets: () => void
}

export const usePockets = (): UsePocketsResult => {
  const userId = useSelector((state: RootState) => state.shared.user_id)

  const [pockets, setPockets] = useState<Pocket[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const fetchPockets = async () => {
    try {
      setIsLoading(true)
      const response = await getPockets(userId)
      setPockets(
        response.data.map((p, index) => ({
          id: p.pocket_id,
          name: p.pocket_name,
          color: CYCLE_COLORS[index % CYCLE_COLORS.length],
          expenses: p.expenses.map((e) => ({
            id: nextExpenseId++,
            name: e.name,
            amount: e.value,
            type: e.type,
          })),
        }))
      )
    } catch {
      setPockets([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchPockets()
  }, [userId])

  const totalAll = pockets.reduce((sum, p) => sum + p.expenses.reduce((s, e) => s + e.amount, 0), 0)
  const totalExpenses = pockets.reduce((sum, p) => sum + p.expenses.length, 0)

  const handleCreatePocket = async (name: string, color: PocketColor) => {
    try {
      const res = await createPocket(name)
      if (res.success) {
        setPockets((prev) => [...prev, { id: res.data.id, name: res.data.name, color, expenses: [] }])
        setIsModalOpen(false)
      }
    } catch {
      // silent — pocket not added if request fails
    }
  }

  const handleDeletePocket = async (id: string) => {
    const previous = pockets
    setPockets((prev) => prev.filter((p) => p.id !== id))
    try {
      await deletePocket(id)
    } catch {
      setPockets(previous)
    }
  }

  const handleRenamePocket = async (id: string, name: string) => {
    const previous = pockets
    setPockets((prev) => prev.map((p) => (p.id === id ? { ...p, name } : p)))
    try {
      await renamePocket(id, name)
    } catch {
      setPockets(previous)
    }
  }

  const handleAddExpense = (pocketId: string, name: string, amount: number) => {
    setPockets((prev) =>
      prev.map((p) =>
        p.id === pocketId
          ? { ...p, expenses: [...p.expenses, { id: nextExpenseId++, name, amount }] }
          : p
      )
    )
  }

  const handleRemoveExpense = (pocketId: string, expenseId: number) => {
    setPockets((prev) =>
      prev.map((p) =>
        p.id === pocketId ? { ...p, expenses: p.expenses.filter((e) => e.id !== expenseId) } : p
      )
    )
  }

  return {
    pockets,
    isLoading,
    isModalOpen,
    totalAll,
    totalExpenses,
    userId,
    setIsModalOpen,
    handleCreatePocket,
    handleDeletePocket,
    handleRenamePocket,
    handleAddExpense,
    handleRemoveExpense,
    refetchPockets: fetchPockets,
  }
}
