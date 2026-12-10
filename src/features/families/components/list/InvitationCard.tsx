import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Check, X, UserPlus, Loader2 } from 'lucide-react'

import { respondToInvitation } from '../../api/families.api'
import type { FamilyInvitation } from '../../types/families.types'

interface InvitationCardProps {
    invitation: FamilyInvitation
    onAccept: (id: string) => void
    onDecline: (id: string) => void
}

const InvitationCard = ({ invitation, onAccept, onDecline }: InvitationCardProps) => {
    const queryClient = useQueryClient()

    const { mutate, isPending, variables } = useMutation({
        mutationFn: (status: 'accepted' | 'rejected') => respondToInvitation(invitation.id, status),
        onSuccess: (_, status) => {
            queryClient.invalidateQueries({ queryKey: ['families'] })
            if (status === 'accepted') onAccept(invitation.id)
            else onDecline(invitation.id)
        },
    })

    const isAccepting = isPending && variables === 'accepted'
    const isRejecting = isPending && variables === 'rejected'

    return (
        <div className="flex items-center gap-4 bg-white dark:bg-secondary-800 rounded-2xl border border-accent-100 dark:border-accent-800 shadow-sm p-4">
            <div className="p-2.5 rounded-xl bg-accent-50 shrink-0">
                <UserPlus size={18} className="text-accent-500" />
            </div>

            <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-secondary-900 dark:text-white truncate">{invitation.family_name}</p>
                <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">
                    Invitado por <span className="font-medium text-secondary-700 dark:text-secondary-200">{invitation.invited_by}</span>
                </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
                <button
                    onClick={() => mutate('rejected')}
                    disabled={isPending}
                    className="p-2 rounded-xl border border-secondary-200 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    title="Rechazar"
                >
                    {isRejecting
                        ? <Loader2 size={15} className="text-secondary-400 animate-spin" />
                        : <X size={15} className="text-secondary-500" />
                    }
                </button>
                <button
                    onClick={() => mutate('accepted')}
                    disabled={isPending}
                    className="p-2 rounded-xl bg-primary-500 hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    title="Aceptar"
                >
                    {isAccepting
                        ? <Loader2 size={15} className="text-white animate-spin" />
                        : <Check size={15} className="text-white" />
                    }
                </button>
            </div>
        </div>
    )
}

export default InvitationCard
