import { Crown, MoreVertical, UserPlus } from 'lucide-react'

import type { FamilyMember, FamilyRole } from '../../../types/families.types'

interface MembersTabProps {
    members: FamilyMember[]
    memberCount: number
    userRole: FamilyRole
    onInvite: () => void
}

const ROLE_LABEL: Record<string, string> = {
    owner: 'Propietario',
    admin: 'Administrador',
    member: 'Miembro',
}

const MembersTab = ({ members, memberCount, userRole, onInvite }: MembersTabProps) => (
    <div className="space-y-4">
        <div className="flex items-center justify-between">
            <p className="text-sm text-secondary-500 dark:text-secondary-400">{memberCount} miembros</p>
            <button
                onClick={onInvite}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-primary-500 hover:bg-primary-600 text-white text-xs font-medium transition-colors"
            >
                <UserPlus size={13} />
                Invitar
            </button>
        </div>

        <div className="space-y-2">
            {members.map((member, i) => (
                <div key={member.id ?? i} className="flex items-center gap-3 bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 p-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center shrink-0">
                        <span className="text-white text-sm font-bold">{member.name.charAt(0)}</span>
                    </div>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                            <p className="text-sm font-medium text-secondary-900 dark:text-white truncate">{member.name}</p>
                            {member.role === 'owner' && <Crown size={12} className="text-accent-500 shrink-0" />}
                        </div>
                        <span className={`text-xs font-medium ${member.role === 'owner' ? 'text-accent-600' : 'text-secondary-500'}`}>
                            {ROLE_LABEL[member.role] ?? member.role}
                        </span>
                    </div>

                    {userRole === 'admin' && member.role !== 'owner' && (
                        <button className="p-1.5 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors shrink-0">
                            <MoreVertical size={15} className="text-secondary-400" />
                        </button>
                    )}
                </div>
            ))}
        </div>
    </div>
)

export default MembersTab
