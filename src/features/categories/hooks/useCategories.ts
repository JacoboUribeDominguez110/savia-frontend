import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import type { RootState } from '../../../store'
import {
    fetchCategories,
    fetchManagedCategories,
    createCategory as apiCreate,
    updateCategory as apiUpdate,
    deactivateCategory as apiDeactivate,
    reorderCategories as apiReorder,
} from '../api/categories.api'
import type { ManagedCategory, ReorderItem } from '../api/categories.api'

export const useCategories = () => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const qc = useQueryClient()

    const invalidateAll = () => {
        qc.invalidateQueries({ queryKey: ['managed-categories', userId] })
        qc.invalidateQueries({ queryKey: ['categories', userId] })
    }

    const { data, isLoading, error } = useQuery({
        queryKey: ['categories', userId],
        queryFn: () => fetchCategories(userId),
        select: (res) => res.data,
        staleTime: 5 * 60 * 1000,
    })

    const { data: managedCategories = [], isLoading: isManagedLoading } = useQuery({
        queryKey: ['managed-categories', userId],
        queryFn: () => fetchManagedCategories(userId).then(r => r.data),
        staleTime: 60_000,
        enabled: !!userId,
    })

    const createMutation = useMutation({
        mutationFn: ({ name, color }: { name: string; color: string }) =>
            apiCreate(userId, name, color).then(r => r.data),
        onSuccess: invalidateAll,
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, patch }: { id: number; patch: { name?: string; color?: string } }) =>
            apiUpdate(id, userId, patch).then(r => r.data),
        onSuccess: invalidateAll,
    })

    const deactivateMutation = useMutation({
        mutationFn: (id: number) => apiDeactivate(id, userId),
        onSuccess: invalidateAll,
    })

    const reorderMutation = useMutation({
        mutationFn: (items: ReorderItem[]) => apiReorder(userId, items),
        onSuccess: invalidateAll,
    })

    return {
        categories: data ?? [],
        isLoading,
        error,
        managedCategories: managedCategories as ManagedCategory[],
        isManagedLoading,
        createCategory: (name: string, color: string) => createMutation.mutateAsync({ name, color }),
        updateCategory: (id: number, patch: { name?: string; color?: string }) => updateMutation.mutateAsync({ id, patch }),
        deactivateCategory: (id: number) => deactivateMutation.mutateAsync(id),
        reorderCategories: (items: ReorderItem[]) => reorderMutation.mutateAsync(items),
        isCreating: createMutation.isPending,
    }
}
