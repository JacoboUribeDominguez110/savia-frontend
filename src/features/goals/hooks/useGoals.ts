import { useState, useEffect, useCallback } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchGoals, fetchArchivedGoals, fetchGoalIdeas, createGoal as apiCreate, updateGoal as apiUpdate, deleteGoal as apiDelete, markGoalAsEmergencyFund as apiMark, unmarkGoalAsEmergencyFund as apiUnmark } from '../api/goals.api'
import type { GoalTerm } from '../api/goals.api'

export interface Goal {
  id: string
  title: string
  description?: string
  amount?: number
  currentAmount?: number
  monthlySavings?: number
  targetDate?: string
  isActive: boolean
  isEmergencyFund: boolean
  isArchived?: boolean
  isIdea?: boolean
  term?: GoalTerm
  pocketId?: string
  startMonth?: string
  ideaCategory?: string | null
  ideaDeadline?: string | null
  ideaInterestRate?: number | null
}

export type GoalColumns = Record<GoalTerm, Goal[]>

const EMPTY: GoalColumns = { short: [], medium: [], long: [] }

const sortGoals = (goals: Goal[]): Goal[] => [
  ...goals.filter(g => g.isActive).sort((a, b) => a.title.localeCompare(b.title, 'es')),
  ...goals.filter(g => !g.isActive).sort((a, b) => a.title.localeCompare(b.title, 'es')),
]

const toGoal = (dto: ReturnType<typeof Object.assign>): Goal => ({
  id: dto.id,
  title: dto.title,
  description: dto.description ?? undefined,
  amount: dto.amount ?? undefined,
  currentAmount: dto.current_amount > 0 ? dto.current_amount : undefined,
  monthlySavings: dto.monthly_savings ?? undefined,
  targetDate: dto.target_date ?? undefined,
  isActive: dto.is_active ?? true,
  isEmergencyFund: dto.is_emergency_fund ?? false,
  isArchived: dto.is_archived ?? false,
  isIdea: dto.is_idea ?? false,
  term: dto.term ?? undefined,
  pocketId: dto.pocket_id ?? undefined,
  startMonth: dto.start_month ?? undefined,
  ideaCategory: dto.idea_category ?? null,
  ideaDeadline: dto.idea_deadline ? String(dto.idea_deadline).slice(0, 7) : null,
  ideaInterestRate: dto.idea_interest_rate ?? null,
})

export const useGoals = () => {
  const [columns, setColumns] = useState<GoalColumns>(EMPTY)
  const [archivedGoals, setArchivedGoals] = useState<Goal[]>([])
  const [ideas, setIdeas] = useState<Goal[]>([])
  const queryClient = useQueryClient()

  const { data: rawGoals, isLoading } = useQuery({
    queryKey: ['goals'],
    queryFn: () => fetchGoals().then(r => r.data),
    staleTime: 30_000,
  })

  useEffect(() => {
    if (!Array.isArray(rawGoals)) return
    const grouped: GoalColumns = { short: [], medium: [], long: [] }
    for (const g of rawGoals) grouped[g.term as GoalTerm].push(toGoal(g))
    setColumns(grouped)
  }, [rawGoals])

  const { data: rawIdeas, isLoading: ideasLoading } = useQuery({
    queryKey: ['goal-ideas'],
    queryFn: () => fetchGoalIdeas().then(r => r.data),
    staleTime: 30_000,
  })

  useEffect(() => {
    if (!Array.isArray(rawIdeas)) return
    setIdeas(rawIdeas.map(toGoal))
  }, [rawIdeas])

  const invalidateGoalsCache = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['goals'] })
  }, [queryClient])

  const handleCreate = async (data: Omit<Goal, 'id'>, term: GoalTerm): Promise<string | null> => {
    const tempId = `temp-${Date.now()}`
    const tempGoal: Goal = { id: tempId, ...data }
    setColumns(prev => ({ ...prev, [term]: sortGoals([...prev[term], tempGoal]) }))
    try {
      const res = await apiCreate({
        title: data.title,
        description: data.description ?? null,
        amount: data.amount ?? null,
        monthly_savings: data.monthlySavings ?? null,
        target_date: data.targetDate ?? null,
        term,
        start_month: data.startMonth ?? null,
      })
      if (res.success) {
        const realGoal = toGoal(res.data)
        setColumns(prev => ({
          ...prev,
          [term]: sortGoals(prev[term].map(g => g.id === tempId ? realGoal : g)),
        }))
        invalidateGoalsCache()
        return realGoal.id
      } else {
        setColumns(prev => ({ ...prev, [term]: prev[term].filter(g => g.id !== tempId) }))
        return null
      }
    } catch {
      setColumns(prev => ({ ...prev, [term]: prev[term].filter(g => g.id !== tempId) }))
      return null
    }
  }

  const handleUpdate = async (goal: Goal, data: Omit<Goal, 'id'>, term: GoalTerm, oldTerm: GoalTerm) => {
    const updated: Goal = { id: goal.id, ...data }
    setColumns(prev => {
      if (oldTerm === term) {
        return { ...prev, [oldTerm]: prev[oldTerm].map(g => g.id === goal.id ? updated : g) }
      }
      return {
        ...prev,
        [oldTerm]: prev[oldTerm].filter(g => g.id !== goal.id),
        [term]: [...prev[term], updated],
      }
    })
    await apiUpdate(goal.id, {
      title: data.title,
      description: data.description ?? null,
      amount: data.amount ?? null,
      monthly_savings: data.monthlySavings ?? null,
      target_date: data.targetDate ?? null,
      term,
      start_month: data.startMonth ?? null,
    })
  }

  const handleDelete = async (term: GoalTerm, id: string) => {
    setColumns(prev => ({ ...prev, [term]: prev[term].filter(g => g.id !== id) }))
    await apiDelete(id)
    invalidateGoalsCache()
  }

  const loadArchived = useCallback(async () => {
    try {
      const res = await fetchArchivedGoals()
      if (res.success) setArchivedGoals(res.data.map(toGoal))
    } catch {
      /* keep empty */
    }
  }, [])

  const handleArchive = async (id: string, term: GoalTerm) => {
    const goal = columns[term].find(g => g.id === id)
    if (!goal) return
    setColumns(prev => ({ ...prev, [term]: prev[term].filter(g => g.id !== id) }))
    setArchivedGoals(prev => [...prev, { ...goal, isArchived: true }])
    await apiUpdate(id, { is_archived: true })
    invalidateGoalsCache()
  }

  const handleUnarchive = async (id: string) => {
    setArchivedGoals(prev => prev.filter(g => g.id !== id))
    await apiUpdate(id, { is_archived: false })
    invalidateGoalsCache()
  }

  const handleTermChange = (id: string, newTerm: GoalTerm) => {
    apiUpdate(id, { term: newTerm })
  }

  const handleToggleActive = async (id: string, term: GoalTerm) => {
    const goal = columns[term].find(g => g.id === id)
    if (!goal) return
    const newIsActive = !goal.isActive
    setColumns(prev => ({
      ...prev,
      [term]: prev[term].map(g => g.id === id ? { ...g, isActive: newIsActive } : g),
    }))
    await apiUpdate(id, { is_active: newIsActive })
    invalidateGoalsCache()
    queryClient.invalidateQueries({ queryKey: ['spending-analysis'] })
  }

  const handleMarkAsEmergencyFund = async (id: string, _term: GoalTerm) => {
    // optimistic: unmark all, mark this one
    setColumns(prev => {
      const next = { ...prev }
      for (const t of ['short', 'medium', 'long'] as GoalTerm[]) {
        next[t] = prev[t].map(g => ({ ...g, isEmergencyFund: g.id === id }))
      }
      return next
    })
    await apiMark(id)
    invalidateGoalsCache()
  }

  const handleUnmarkEmergencyFund = async () => {
    setColumns(prev => {
      const next = { ...prev }
      for (const t of ['short', 'medium', 'long'] as GoalTerm[]) {
        next[t] = prev[t].map(g => ({ ...g, isEmergencyFund: false }))
      }
      return next
    })
    await apiUnmark()
  }

  const handleCreateIdea = async (title: string, amount?: number | null, ideaCategory?: string | null, ideaDeadline?: string | null, ideaInterestRate?: number | null) => {
    const tempId = `temp-${Date.now()}`
    const tempIdea: Goal = { id: tempId, title, amount: amount ?? undefined, isActive: false, isEmergencyFund: false, isIdea: true, ideaCategory, ideaDeadline, ideaInterestRate }
    setIdeas(prev => [tempIdea, ...prev])
    try {
      const res = await apiCreate({ title, amount: amount ?? null, term: 'short', is_idea: true, idea_category: ideaCategory ?? null, idea_deadline: ideaDeadline ? ideaDeadline + '-01' : null, idea_interest_rate: ideaInterestRate ?? null })
      if (res.success) {
        const realIdea = toGoal(res.data)
        setIdeas(prev => prev.map(i => i.id === tempId ? realIdea : i))
      } else {
        setIdeas(prev => prev.filter(i => i.id !== tempId))
      }
    } catch {
      setIdeas(prev => prev.filter(i => i.id !== tempId))
    }
  }

  const handleDeleteIdea = async (id: string) => {
    setIdeas(prev => prev.filter(i => i.id !== id))
    await apiDelete(id)
  }

  const handleConvertIdeaToGoal = async (id: string, term: GoalTerm) => {
    const idea = ideas.find(i => i.id === id)
    if (!idea) return
    setIdeas(prev => prev.filter(i => i.id !== id))
    await apiUpdate(id, { is_idea: false, is_active: true, term })
    invalidateGoalsCache()
  }

  const handleUpdateIdea = async (id: string, title: string, amount: number | null, ideaCategory?: string | null, ideaDeadline?: string | null, ideaInterestRate?: number | null) => {
    setIdeas(prev => prev.map(i => i.id === id ? { ...i, title, amount: amount ?? undefined, ideaCategory, ideaDeadline, ideaInterestRate } : i))
    await apiUpdate(id, { title, amount, idea_category: ideaCategory ?? null, idea_deadline: ideaDeadline ? ideaDeadline + '-01' : null, idea_interest_rate: ideaInterestRate ?? null })
  }

  return { columns, setColumns, isLoading, archivedGoals, loadArchived, handleCreate, handleUpdate, handleDelete, handleTermChange, handleToggleActive, handleArchive, handleUnarchive, handleMarkAsEmergencyFund, handleUnmarkEmergencyFund, ideas, ideasLoading, handleCreateIdea, handleDeleteIdea, handleConvertIdeaToGoal, handleUpdateIdea }
}
