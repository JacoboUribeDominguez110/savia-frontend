import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import type { RootState } from '../../../store'
import {
    getOutings, getOpenOutings, getDrafts,
    createOuting, updateOuting, closeOuting, deleteOuting,
    addOutingItem, updateOutingItem, deleteOutingItem,
    createDraftItem, matchDraftItem, deleteDraftItem, updateDraftItem,
} from '../api/outings.api'
import type { CreateOutingPayload, UpdateOutingPayload, CreateOutingItemPayload, UpdateOutingItemPayload, CreateDraftItemPayload, UpdateDraftItemPayload } from '../types/outings.types'

export const useOutings = () => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const qc = useQueryClient()

    const invalidate = () => {
        qc.invalidateQueries({ queryKey: ['outings', userId] })
        qc.invalidateQueries({ queryKey: ['outings-open', userId] })
        qc.invalidateQueries({ queryKey: ['outings-drafts', userId] })
    }

    const { data: allOutings = [], isLoading } = useQuery({
        queryKey: ['outings', userId],
        queryFn: () => getOutings(userId).then(r => r.data),
        staleTime: 30_000,
        enabled: !!userId,
    })

    const { data: openOutings = [] } = useQuery({
        queryKey: ['outings-open', userId],
        queryFn: () => getOpenOutings(userId).then(r => r.data),
        staleTime: 30_000,
        enabled: !!userId,
    })

    const { data: drafts = [] } = useQuery({
        queryKey: ['outings-drafts', userId],
        queryFn: () => getDrafts(userId).then(r => r.data),
        staleTime: 30_000,
        enabled: !!userId,
    })

    const activeOuting = openOutings[0] ?? null

    const createMutation = useMutation({
        mutationFn: (payload: CreateOutingPayload) => createOuting(payload).then(r => r.data),
        onSuccess: invalidate,
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateOutingPayload }) =>
            updateOuting(id, data).then(r => r.data),
        onSuccess: invalidate,
    })

    const closeMutation = useMutation({
        mutationFn: (id: string) => closeOuting(id).then(r => r.data),
        onSuccess: invalidate,
    })

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteOuting(id),
        onSuccess: invalidate,
    })

    const addItemMutation = useMutation({
        mutationFn: ({ outingId, data }: { outingId: string; data: CreateOutingItemPayload }) =>
            addOutingItem(outingId, data).then(r => r.data),
        onSuccess: invalidate,
    })

    const updateItemMutation = useMutation({
        mutationFn: ({ outingId, itemId, data }: { outingId: string; itemId: string; data: UpdateOutingItemPayload }) =>
            updateOutingItem(outingId, itemId, data).then(r => r.data),
        onSuccess: invalidate,
    })

    const deleteItemMutation = useMutation({
        mutationFn: ({ outingId, itemId }: { outingId: string; itemId: string }) =>
            deleteOutingItem(outingId, itemId),
        onSuccess: invalidate,
    })

    const createDraftMutation = useMutation({
        mutationFn: (payload: CreateDraftItemPayload) => createDraftItem(payload).then(r => r.data),
        onSuccess: invalidate,
    })

    const matchDraftMutation = useMutation({
        mutationFn: ({ itemId, transactionId }: { itemId: string; transactionId: string }) =>
            matchDraftItem(itemId, transactionId),
        onSuccess: invalidate,
    })

    const deleteDraftMutation = useMutation({
        mutationFn: (itemId: string) => deleteDraftItem(itemId),
        onSuccess: invalidate,
    })

    const updateDraftMutation = useMutation({
        mutationFn: ({ itemId, data }: { itemId: string; data: UpdateDraftItemPayload }) =>
            updateDraftItem(itemId, data).then(r => r.data),
        onSuccess: invalidate,
    })

    return {
        userId,
        allOutings,
        openOutings,
        activeOuting,
        drafts,
        isLoading,
        createOuting: (data: Omit<CreateOutingPayload, 'user_id'>) =>
            createMutation.mutateAsync({ ...data, user_id: userId }),
        updateOuting: (id: string, data: UpdateOutingPayload) =>
            updateMutation.mutateAsync({ id, data }),
        closeOuting: (id: string) => closeMutation.mutateAsync(id),
        deleteOuting: (id: string) => deleteMutation.mutateAsync(id),
        addItem: (outingId: string, data: CreateOutingItemPayload) =>
            addItemMutation.mutateAsync({ outingId, data }),
        updateItem: (outingId: string, itemId: string, data: UpdateOutingItemPayload) =>
            updateItemMutation.mutateAsync({ outingId, itemId, data }),
        deleteItem: (outingId: string, itemId: string) =>
            deleteItemMutation.mutateAsync({ outingId, itemId }),
        createDraft: (data: CreateDraftItemPayload) =>
            createDraftMutation.mutateAsync(data),
        matchDraft: (itemId: string, transactionId: string) =>
            matchDraftMutation.mutateAsync({ itemId, transactionId }),
        deleteDraft: (itemId: string) =>
            deleteDraftMutation.mutateAsync(itemId),
        updateDraft: (itemId: string, data: UpdateDraftItemPayload) =>
            updateDraftMutation.mutateAsync({ itemId, data }),
        isCreating: createMutation.isPending,
        isClosing: closeMutation.isPending,
        isCreatingDraft: createDraftMutation.isPending,
    }
}
