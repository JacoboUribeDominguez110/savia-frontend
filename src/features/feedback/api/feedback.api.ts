import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'

export interface SubmitFeedbackPayload {
    type: 'bug' | 'improvement'
    module?: string
    description: string
    severity?: 'low' | 'medium' | 'high'
    motivation?: string
}

export interface FeedbackReport {
    id: string
    type: 'bug' | 'improvement'
    module: string | null
    description: string
    severity: 'low' | 'medium' | 'high' | null
    motivation: string | null
    status: 'pending' | 'accepted' | 'discarded'
    created_at: string
}

export const submitFeedback = (payload: SubmitFeedbackPayload) =>
    webServices.SetData<ApiResponse<FeedbackReport>>({
        endpoint: '/api/feedback',
        data: payload,
    })

export const getMyFeedback = () =>
    webServices.GetData<ApiResponse<FeedbackReport[]>>({ endpoint: '/api/feedback/mine' })
