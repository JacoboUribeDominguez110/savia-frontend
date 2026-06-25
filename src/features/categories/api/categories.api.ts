import webServices from '../../../utils/webservices'

import type { ApiResponse } from '../../../types/api'
import type { Category } from '../../../types/categories'

export const fetchCategories = (userId: string) =>
    webServices.GetData<ApiResponse<Category[]>>({
        endpoint: `/api/categories/user/${userId}`,
    })
