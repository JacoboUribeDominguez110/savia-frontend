import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'
import type { UserProfile, UpdateProfilePayload, ChangePasswordPayload } from '../types/profile.types'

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
