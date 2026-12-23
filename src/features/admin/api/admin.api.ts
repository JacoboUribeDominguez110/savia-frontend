import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'

export interface AdminUser {
    id: string
    email: string
    full_name: string
    is_beta_tester: boolean
    is_admin: boolean
    created_at: string
}

export interface CreateUserPayload {
    email: string
    full_name: string
}

export interface CreateUserResponse {
    user: AdminUser
    temp_password: string
}

export interface FeedbackReport {
    id: string
    user_id: string
    user_email: string
    user_name: string
    type: 'bug' | 'improvement'
    module: string | null
    description: string
    severity: 'low' | 'medium' | 'high' | null
    motivation: string | null
    status: 'pending' | 'accepted' | 'discarded' | 'applied'
    created_at: string
}

export const listUsers = () =>
    webServices.GetData<ApiResponse<AdminUser[]>>({ endpoint: '/api/admin/users' })

export const createUser = (payload: CreateUserPayload) =>
    webServices.SetData<ApiResponse<CreateUserResponse>>({
        endpoint: '/api/admin/users',
        data: payload,
    })

export const toggleBetaTester = (userId: string) =>
    webServices.SetData<ApiResponse<AdminUser>>({
        endpoint: `/api/admin/users/${userId}/beta`,
        method: 'PATCH',
    })

export const listFeedback = () =>
    webServices.GetData<ApiResponse<FeedbackReport[]>>({ endpoint: '/api/admin/feedback' })

export const updateFeedbackStatus = (id: string, status: FeedbackReport['status']) =>
    webServices.SetData<ApiResponse<FeedbackReport>>({
        endpoint: `/api/admin/feedback/${id}/status`,
        method: 'PATCH',
        data: { status },
    })
