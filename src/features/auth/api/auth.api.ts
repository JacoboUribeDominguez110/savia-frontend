import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'
import type { LoginPayload, LoginResponse, VerifyTokenResponse, AuthUser } from '../types/auth.types'

export const login = (payload: LoginPayload) =>
    webServices.SetData<ApiResponse<LoginResponse>>({
        endpoint: '/api/auth/login',
        data: payload,
    })

export const verifyToken = () =>
    webServices.GetData<ApiResponse<VerifyTokenResponse>>({
        endpoint: '/api/auth/verify',
    })

export const getMe = () =>
    webServices.GetData<ApiResponse<AuthUser>>({
        endpoint: '/api/auth/me',
    })

export const changePasswordForced = (newPassword: string) =>
    webServices.SetData<ApiResponse<null>>({
        endpoint: '/api/auth/change-password-forced',
        data: { newPassword },
    })
