import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'
import type { EventWithTransactions, CreateEventPayload, UpdateEventPayload } from '../types/events.types'

export const getEvents = (userId: string) =>
    webServices.GetData<ApiResponse<EventWithTransactions[]>>({ endpoint: `/api/events/user/${userId}` })

export const getEvent = (id: string) =>
    webServices.GetData<ApiResponse<EventWithTransactions>>({ endpoint: `/api/events/${id}` })

export const createEvent = (data: CreateEventPayload) =>
    webServices.SetData<ApiResponse<EventWithTransactions>>({ endpoint: '/api/events', data })

export const updateEvent = (id: string, data: UpdateEventPayload) =>
    webServices.SetData<ApiResponse<EventWithTransactions>>({ endpoint: `/api/events/${id}`, data, method: 'PUT' })

export const deleteEvent = (id: string) =>
    webServices.SetData<ApiResponse<null>>({ endpoint: `/api/events/${id}`, method: 'DELETE' })

export const addTransactionToEvent = (eventId: string, transactionId: string) =>
    webServices.SetData<ApiResponse<EventWithTransactions>>({
        endpoint: `/api/events/${eventId}/transactions`,
        data: { transaction_id: transactionId },
    })

export const removeTransactionFromEvent = (eventId: string, transactionId: string) =>
    webServices.SetData<ApiResponse<EventWithTransactions>>({
        endpoint: `/api/events/${eventId}/transactions/${transactionId}`,
        method: 'DELETE',
    })
