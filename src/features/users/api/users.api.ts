import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'
import type { UserProfile } from '../types/users.types'

export const getUserProfile = () =>
    webServices.GetData<ApiResponse<UserProfile>>({
        endpoint: '/api/users/profile',
    })
