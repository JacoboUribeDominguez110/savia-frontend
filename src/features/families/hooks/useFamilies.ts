import { useQuery } from '@tanstack/react-query'

import { getFamilies } from '../api/families.api'
import type { Family, FamilyInvitation } from '../types/families.types'
import type { FamilyApiItem, PendingInvitationApiItem } from '../api/families.api'

const HARDCODED_PENDING_INVITATIONS = 2
const HARDCODED_MONTHLY_INCOME = 1000000

const toFamily = (item: FamilyApiItem): Family => ({
    id: item.id,
    name: item.name,
    description: item.description,
    photo_url: item.image_url,
    created_at: '',
    role: item.role === 'owner' ? 'admin' : item.role,
    member_count: item.total_members,
    monthly_income: HARDCODED_MONTHLY_INCOME,
    monthly_expenses: 0,
    pending_invitations: HARDCODED_PENDING_INVITATIONS,
    members: [],
})

const toInvitation = (item: PendingInvitationApiItem): FamilyInvitation => ({
    id: item.id,
    family_name: item.family_name,
    invited_by: item.invited_by_name,
    invited_at: item.invited_at,
})

export const useFamilies = () => {
    const { data, isLoading, error } = useQuery({
        queryKey: ['families'],
        queryFn: () => getFamilies().then(res => res.data),
        staleTime: 2 * 60 * 1000,
    })

    return {
        families: (data?.families ?? []).map(toFamily),
        invitations: (data?.pending_invitations ?? []).map(toInvitation),
        isLoading,
        error,
    }
}
