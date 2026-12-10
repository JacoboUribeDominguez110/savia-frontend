import { Users, TrendingUp, Crown, ArrowRight, Bell } from 'lucide-react'

import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'
import type { Family } from '../../types/families.types'

interface FamilyCardProps {
    family: Family
    onEnter: (family: Family) => void
}

const FamilyCard = ({ family, onEnter }: FamilyCardProps) => {
    const { formatCurrency } = useUserPreferences()
    const isAdmin = family.role === 'admin'

    return (
        <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 shadow-sm hover:shadow-md transition-shadow p-5">
            <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary-400 to-accent-500 shrink-0">
                        <Users size={18} className="text-white" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-secondary-900 dark:text-white text-sm leading-tight">{family.name}</h3>
                        <div className="flex items-center gap-1.5 mt-1">
                            {isAdmin ? (
                                <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-accent-100 text-accent-700">
                                    <Crown size={10} />
                                    Administrador
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-secondary-100 text-secondary-600">
                                    Miembro
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {isAdmin && family.pending_invitations > 0 && (
                    <div className="relative shrink-0">
                        <Bell size={16} className="text-secondary-400" />
                        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-accent-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                            {family.pending_invitations}
                        </span>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-secondary-50 dark:bg-secondary-700 rounded-xl p-3">
                    <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-1">Miembros</p>
                    <p className="text-sm font-semibold text-secondary-900 dark:text-white">{family.member_count}</p>
                </div>
                <div className="bg-primary-50 rounded-xl p-3">
                    <div className="flex items-center gap-1 mb-1">
                        <TrendingUp size={11} className="text-primary-500" />
                        <p className="text-xs text-secondary-500">Ingresos mes</p>
                    </div>
                    <p className="text-sm font-semibold text-primary-700">{formatCurrency(family.monthly_income)}</p>
                </div>
            </div>

            <div className="flex items-center gap -2 mb-4">
                {family.members.slice(0, 5).map((member, i) => (
                    <div
                        key={member.id}
                        style={{ marginLeft: i > 0 ? '-8px' : 0 }}
                        className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-300 to-accent-400 border-2 border-white dark:border-secondary-800 flex items-center justify-center shrink-0"
                        title={member.name}
                    >
                        <span className="text-white text-[10px] font-bold">
                            {member.name.charAt(0).toUpperCase()}
                        </span>
                    </div>
                ))}
                {family.member_count > 5 && (
                    <div style={{ marginLeft: '-8px' }} className="w-7 h-7 rounded-full bg-secondary-200 dark:bg-secondary-700 border-2 border-white dark:border-secondary-800 flex items-center justify-center shrink-0">
                        <span className="text-secondary-600 dark:text-secondary-300 text-[10px] font-bold">+{family.member_count - 5}</span>
                    </div>
                )}
            </div>

            <button
                onClick={() => onEnter(family)}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white text-sm font-medium transition-all duration-200 shadow-sm"
            >
                Gestionar familia
                <ArrowRight size={14} />
            </button>
        </div>
    )
}

export default FamilyCard
