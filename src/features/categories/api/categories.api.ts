import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'
import type { Category } from '../../../types/categories'

export interface ManagedCategory {
    id: number
    name: string
    color: string | null
    order: number
}

export interface ReorderItem {
    id: number
    order: number
}

export const fetchCategories = (userId: string) =>
    webServices.GetData<ApiResponse<Category[]>>({
        endpoint: `/api/categories/user/${userId}`,
    })

export const fetchManagedCategories = (userId: string) =>
    webServices.GetData<ApiResponse<ManagedCategory[]>>({
        endpoint: `/api/categories/user/${userId}`,
    })

export const createCategory = (userId: string, name: string, color: string) =>
    webServices.SetData<ApiResponse<ManagedCategory>>({
        endpoint: '/api/categories',
        data: { userId, name, color },
    })

export const updateCategory = (id: number, userId: string, data: { name?: string; color?: string }) =>
    webServices.SetData<ApiResponse<ManagedCategory>>({
        endpoint: `/api/categories/${id}`,
        data: { userId, ...data },
        method: 'PATCH',
    })

export const deactivateCategory = (id: number, userId: string) =>
    webServices.SetData<ApiResponse<null>>({
        endpoint: `/api/categories/${id}`,
        data: { userId },
        method: 'DELETE',
    })

export const reorderCategories = (userId: string, items: ReorderItem[]) =>
    webServices.SetData<ApiResponse<null>>({
        endpoint: '/api/categories/reorder',
        data: { userId, items },
    })
