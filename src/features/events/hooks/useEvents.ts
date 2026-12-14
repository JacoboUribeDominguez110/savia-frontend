import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import type { RootState } from '../../../store'
import { getEvents, createEvent, updateEvent, deleteEvent, addTransactionToEvent, removeTransactionFromEvent } from '../api/events.api'
import type { CreateEventPayload, UpdateEventPayload } from '../types/events.types'

export const useEvents = () => {
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const qc = useQueryClient()

    const invalidate = () => qc.invalidateQueries({ queryKey: ['events', userId] })

    const { data: events = [], isLoading, error: eventsError } = useQuery({
        queryKey: ['events', userId],
        queryFn: () => getEvents(userId).then(r => r.data),
        staleTime: 30_000,
        enabled: !!userId,
    })

    const createMutation = useMutation({
        mutationFn: (payload: Omit<CreateEventPayload, 'user_id'>) =>
            createEvent({ ...payload, user_id: userId }).then(r => r.data),
        onSuccess: invalidate,
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: UpdateEventPayload }) =>
            updateEvent(id, payload).then(r => r.data),
        onSuccess: invalidate,
    })

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteEvent(id),
        onSuccess: invalidate,
    })

    const addTxMutation = useMutation({
        mutationFn: ({ eventId, transactionId }: { eventId: string; transactionId: string }) =>
            addTransactionToEvent(eventId, transactionId).then(r => r.data),
        onSuccess: invalidate,
    })

    const removeTxMutation = useMutation({
        mutationFn: ({ eventId, transactionId }: { eventId: string; transactionId: string }) =>
            removeTransactionFromEvent(eventId, transactionId),
        onSuccess: invalidate,
    })

    return {
        events,
        isLoading,
        eventsError,
        createEvent: (payload: Omit<CreateEventPayload, 'user_id'>) => createMutation.mutateAsync(payload),
        updateEvent: (id: string, payload: UpdateEventPayload) => updateMutation.mutateAsync({ id, payload }),
        deleteEvent: (id: string) => deleteMutation.mutateAsync(id),
        addTransaction: (eventId: string, transactionId: string) => addTxMutation.mutateAsync({ eventId, transactionId }),
        removeTransaction: (eventId: string, transactionId: string) => removeTxMutation.mutateAsync({ eventId, transactionId }),
        isCreating: createMutation.isPending,
    }
}
