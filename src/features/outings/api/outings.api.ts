import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'
import type { Outing, DraftItem, CreateOutingPayload, UpdateOutingPayload, CreateOutingItemPayload, UpdateOutingItemPayload, CreateDraftItemPayload, UpdateDraftItemPayload } from '../types/outings.types'

export const getOutings = (userId: string) =>
    webServices.GetData<ApiResponse<Outing[]>>({ endpoint: `/api/outings/user/${userId}` })

export const getOpenOutings = (userId: string) =>
    webServices.GetData<ApiResponse<Outing[]>>({ endpoint: `/api/outings/user/${userId}/open` })

export const getDrafts = (userId: string) =>
    webServices.GetData<ApiResponse<DraftItem[]>>({ endpoint: `/api/outings/user/${userId}/drafts` })

export const createOuting = (data: CreateOutingPayload) =>
    webServices.SetData<ApiResponse<Outing>>({ endpoint: '/api/outings', data })

export const updateOuting = (id: string, data: UpdateOutingPayload) =>
    webServices.SetData<ApiResponse<Outing>>({ endpoint: `/api/outings/${id}`, data, method: 'PUT' })

export const closeOuting = (id: string) =>
    webServices.SetData<ApiResponse<Outing>>({ endpoint: `/api/outings/${id}/close` })

export const deleteOuting = (id: string) =>
    webServices.SetData<ApiResponse<null>>({ endpoint: `/api/outings/${id}`, method: 'DELETE' })

export const addOutingItem = (outingId: string, data: CreateOutingItemPayload) =>
    webServices.SetData<ApiResponse<Outing>>({ endpoint: `/api/outings/${outingId}/items`, data })

export const updateOutingItem = (outingId: string, itemId: string, data: UpdateOutingItemPayload) =>
    webServices.SetData<ApiResponse<Outing>>({ endpoint: `/api/outings/${outingId}/items/${itemId}`, data, method: 'PUT' })

export const deleteOutingItem = (outingId: string, itemId: string) =>
    webServices.SetData<ApiResponse<null>>({ endpoint: `/api/outings/${outingId}/items/${itemId}`, method: 'DELETE' })

export const createDraftItem = (data: CreateDraftItemPayload) =>
    webServices.SetData<ApiResponse<DraftItem>>({ endpoint: '/api/outings/drafts', data })

export const matchDraftItem = (itemId: string, transactionId: string) =>
    webServices.SetData<ApiResponse<null>>({
        endpoint: `/api/outings/items/${itemId}/match`,
        data: { transaction_id: transactionId },
        method: 'PATCH',
    })

export const deleteDraftItem = (itemId: string) =>
    webServices.SetData<ApiResponse<null>>({ endpoint: `/api/outings/drafts/${itemId}`, method: 'DELETE' })

export const updateDraftItem = (itemId: string, data: UpdateDraftItemPayload) =>
    webServices.SetData<ApiResponse<DraftItem>>({ endpoint: `/api/outings/drafts/${itemId}`, data, method: 'PUT' })
