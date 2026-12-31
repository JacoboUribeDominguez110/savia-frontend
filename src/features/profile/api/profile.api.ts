import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'
import type { UserProfile, UpdateProfilePayload, ChangePasswordPayload, SalaryResult } from '../types/profile.types'

export const getProfile = () =>
    webServices.GetData<ApiResponse<UserProfile>>({ endpoint: '/api/users/me' })

export const updateProfile = (payload: UpdateProfilePayload) =>
    webServices.SetData<ApiResponse<UserProfile>>({
        endpoint: '/api/users/profile',
        data: payload,
        method: 'PUT',
    })

export const changePassword = (payload: ChangePasswordPayload) =>
    webServices.SetData<ApiResponse<null>>({
        endpoint: '/api/users/password',
        data: payload,
        method: 'PUT',
    })

export const getSalary = (userId: string) =>
    webServices.GetData<ApiResponse<SalaryResult>>({ endpoint: `/api/users/${userId}/salary` })

export const updateSalary = (amount: number) =>
    webServices.SetData<ApiResponse<SalaryResult>>({
        endpoint: '/api/users/salary',
        data: { amount },
        method: 'PUT',
    })

export const updateBalanceAdjustment = (adjustment: number) =>
    webServices.SetData<ApiResponse<{ balance_adjustment: number }>>({
        endpoint: '/api/users/balance-adjustment',
        data: { adjustment },
        method: 'PATCH',
    })
