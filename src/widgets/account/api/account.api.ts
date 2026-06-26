import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'
import type { DrawerData } from '../types/account.types'

export const getDrawerUserInfo = () =>
    webServices.GetData<ApiResponse<DrawerData>>({
        endpoint: '/api/drawer',
    })
