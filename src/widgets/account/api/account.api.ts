import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'
import type { DrawerData } from '../types/account.types'

export const getDrawerUserInfo = () =>
    webServices.GetData<ApiResponse<DrawerData>>({
        endpoint: '/api/drawer',
    })

export const updateSalary = (amount: number) =>
    webServices.SetData<ApiResponse<{ full_name: string; amount: number }>>({
        endpoint: '/api/users/salary',
        data: { amount },
        method: 'PUT',
    })
