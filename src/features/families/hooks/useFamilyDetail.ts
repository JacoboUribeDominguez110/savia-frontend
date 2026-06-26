import { useQuery } from '@tanstack/react-query'

import { getFamilyDetail } from '../api/families.api'
import type { FamilyMember, SentInvitation, FamilyRole } from '../types/families.types'

export interface FamilyDetailView {
    id: string
    name: string
    description: string | null
    created_at: string
    role: FamilyRole
    member_count: number
    members: FamilyMember[]
    invitations: SentInvitation[]
    pending_invitations: number
}

export const useFamilyDetail = (familyId: string) => {
    const { data, isLoading, error } = useQuery({
        queryKey: ['family-detail', familyId],
        queryFn: () => getFamilyDetail(familyId).then(res => res.data),
        staleTime: 2 * 60 * 1000,
    })

    const detail: FamilyDetailView | null = data
        ? {
              id: data.id,
              name: data.name,
              description: data.description,
              created_at: data.created_at,
              role: data.user_role === 'member' ? 'member' : 'admin',
              member_count: data.members.length,
              members: data.members.map((m, i) => ({
                  id: String(i),
                  name: m.full_name,
                  avatar_url: null,
                  role: m.role,
              })),
              invitations: data.invitations.map(inv => ({
                  email: inv.invited_email,
                  status: inv.status,
                  sent_at: inv.invited_at,
                  responded_at: inv.responded_at,
              })),
              pending_invitations: data.invitations.filter(i => i.status === 'pending').length,
          }
        : null

    return { detail, isLoading, error }
}
