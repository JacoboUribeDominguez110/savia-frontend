import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  fetchGoalCategories,
  createGoalCategory,
  updateGoalCategory,
  deleteGoalCategory,
  type GoalCategoryDto,
} from '../api/goal-categories.api'

export type { GoalCategoryDto }

export const useGoalCategories = () => {
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['goal-categories'],
    queryFn: () => fetchGoalCategories().then(r => r.data ?? []),
    staleTime: 60_000,
  })

  const categories: GoalCategoryDto[] = data ?? []

  const getLabelForKey = (key: string | null | undefined): string => {
    if (!key) return ''
    return categories.find(c => c.name === key)?.label ?? key
  }

  const getIconForKey = (key: string | null | undefined): string | null => {
    if (!key) return null
    return categories.find(c => c.name === key)?.icon ?? null
  }

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['goal-categories'] })

  const handleCreate = async (label: string, icon?: string | null) => {
    const res = await createGoalCategory(label, icon)
    if (res.success) invalidate()
    return res
  }

  const handleUpdate = async (cat: GoalCategoryDto, label: string, icon: string | null) => {
    const res = await updateGoalCategory(cat.id, label, icon, cat.name)
    if (res.success) {
      invalidate()
      queryClient.invalidateQueries({ queryKey: ['goal-ideas'] })
    }
    return res
  }

  const handleDelete = async (cat: GoalCategoryDto, force = false) => {
    const res = await deleteGoalCategory(cat.id, cat.name, force)
    if (res.success) {
      invalidate()
      if (force) queryClient.invalidateQueries({ queryKey: ['goal-ideas'] })
    }
    return res
  }

  return { categories, isLoading, getLabelForKey, getIconForKey, handleCreate, handleUpdate, handleDelete }
}
