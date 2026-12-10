import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'

export type NotificationSeverity = 'info' | 'warning' | 'danger'
export type NotificationType = 'upcoming_expense' | 'budget_alert'

export interface AppNotification {
    id: string
    type: NotificationType
    title: string
    body: string
    severity: NotificationSeverity
}

export const fetchNotifications = (userId: string) =>
    webServices.GetData<ApiResponse<AppNotification[]>>({
        endpoint: `/api/notifications/${userId}`,
    })
