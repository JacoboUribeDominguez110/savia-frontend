import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'

export interface FamilyApiItem {
    id: string
    name: string
    description: string | null
    image_url: string | null
    role: 'owner' | 'admin' | 'member'
    total_members: number
}

export interface PendingInvitationApiItem {
    id: string
    family_id: string
    family_name: string
    family_image_url: string | null
    invited_by_name: string
    status: 'pending'
    invited_at: string
}

export interface FamiliesApiData {
    families: FamilyApiItem[]
    pending_invitations: PendingInvitationApiItem[]
}

export const getFamilies = () =>
    webServices.GetData<ApiResponse<FamiliesApiData>>({
        endpoint: '/api/families/summary',
    })

export interface CreateFamilyPayload {
    name: string
    description?: string
}

export interface CreateFamilyResponse {
    id: string
    name: string
    description: string | null
    image_url: string | null
    owner_user_id: string
    created_at: string
}

export const createFamily = (payload: CreateFamilyPayload) =>
    webServices.SetData<ApiResponse<CreateFamilyResponse>>({
        endpoint: '/api/families',
        data: payload,
    })

export const respondToInvitation = (invitationId: string, status: 'accepted' | 'rejected') =>
    webServices.SetData<ApiResponse<{ id: string; family_id: string; status: string; responded_at: string }>>({
        endpoint: `/api/families/invitations/${invitationId}`,
        data: { status },
        method: 'PATCH',
    })

export interface FamilyDetailMemberApi {
    full_name: string
    role: 'owner' | 'admin' | 'member'
}

export interface FamilyDetailInvitationApi {
    invited_email: string
    invited_at: string
    status: 'pending' | 'accepted' | 'rejected'
    responded_at: string | null
}

export interface FamilyDetailApiData {
    id: string
    name: string
    description: string | null
    created_at: string
    user_role: 'owner' | 'admin' | 'member'
    members: FamilyDetailMemberApi[]
    invitations: FamilyDetailInvitationApi[]
}

export const getFamilyDetail = (familyId: string) =>
    webServices.GetData<ApiResponse<FamilyDetailApiData>>({
        endpoint: `/api/families/${familyId}`,
    })

export interface SendInvitationResponse {
    id: string
    invited_email: string
    status: 'pending'
    invited_at: string
}

export const sendInvitation = (familyId: string, email: string) =>
    webServices.SetData<ApiResponse<SendInvitationResponse>>({
        endpoint: `/api/families/${familyId}/invitations`,
        data: { email },
    })
