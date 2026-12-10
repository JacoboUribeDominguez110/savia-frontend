import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Users, Crown, LayoutDashboard, UserCheck, Mail, Settings, ExternalLink, Loader2 } from 'lucide-react'

import SummaryTab from './tabs/SummaryTab'
import MembersTab from './tabs/MembersTab'
import InvitationsTab from './tabs/InvitationsTab'
import SettingsTab from './tabs/SettingsTab'
import { useFamilyDetail } from '../../hooks/useFamilyDetail'
import type { Family } from '../../types/families.types'

type Tab = 'summary' | 'members' | 'invitations' | 'settings'

const TABS: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'summary',     label: 'Resumen',       icon: LayoutDashboard },
    { id: 'members',     label: 'Miembros',      icon: UserCheck },
    { id: 'invitations', label: 'Invitaciones',  icon: Mail },
    { id: 'settings',    label: 'Configuración', icon: Settings },
]

const FamilyDetail = () => {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const [activeTab, setActiveTab] = useState<Tab>('summary')
    const [focusInvite, setFocusInvite] = useState(false)

    useEffect(() => {
        if (activeTab !== 'invitations') setFocusInvite(false)
    }, [activeTab])

    const { detail, isLoading, error } = useFamilyDetail(id!)

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 size={24} className="animate-spin text-primary-500" />
            </div>
        )
    }

    if (error || !detail) {
        return (
            <div className="flex flex-col items-center gap-4 py-20 text-center">
                <Users size={36} className="text-secondary-300" />
                <p className="text-secondary-500">Familia no encontrada.</p>
                <button onClick={() => navigate('/families')} className="text-primary-600 text-sm font-medium hover:underline">
                    Volver a familias
                </button>
            </div>
        )
    }

    const isAdmin = detail.role === 'admin'
    const createdYear = new Date(detail.created_at).getFullYear()

    const settingsFamily: Family = {
        id: detail.id,
        name: detail.name,
        description: detail.description,
        photo_url: null,
        created_at: detail.created_at,
        role: detail.role,
        member_count: detail.member_count,
        monthly_income: 0,
        monthly_expenses: 0,
        pending_invitations: detail.pending_invitations,
        members: detail.members,
    }

    return (
        <div className="space-y-6">
            <div className="flex items-start gap-3">
                <button
                    onClick={() => navigate('/families')}
                    className="mt-0.5 p-2 rounded-xl hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors shrink-0"
                >
                    <ArrowLeft size={17} className="text-secondary-600" />
                </button>

                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-xl font-bold text-secondary-900 dark:text-white">{detail.name}</h2>
                        {isAdmin ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-accent-100 text-accent-700">
                                <Crown size={10} />
                                Administrador
                            </span>
                        ) : (
                            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-secondary-100 text-secondary-600">
                                Miembro
                            </span>
                        )}
                    </div>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-0.5">
                        {detail.member_count} miembros · desde {createdYear}
                    </p>
                    {detail.description && (
                        <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-1 line-clamp-2">{detail.description}</p>
                    )}
                </div>

                <button className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-primary-200 dark:border-primary-700 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 text-xs font-medium transition-colors shrink-0">
                    <ExternalLink size={13} />
                    Finanzas familiares
                </button>
            </div>

            <div className="border-b border-secondary-100 dark:border-secondary-700">
                <div className="flex gap-1 overflow-x-auto">
                    {TABS.map(({ id: tabId, label, icon: Icon }) => (
                        <button
                            key={tabId}
                            onClick={() => setActiveTab(tabId)}
                            className={`relative flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
                                activeTab === tabId
                                    ? 'text-primary-600'
                                    : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200'
                            }`}
                        >
                            <Icon size={14} />
                            {label}
                            {tabId === 'invitations' && isAdmin && detail.pending_invitations > 0 && (
                                <span className="w-4 h-4 bg-accent-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                                    {detail.pending_invitations}
                                </span>
                            )}
                            {activeTab === tabId && (
                                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary-400 to-accent-500 rounded-full" />
                            )}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                {activeTab === 'summary' && <SummaryTab />}
                {activeTab === 'members' && (
                    <MembersTab
                        members={detail.members}
                        memberCount={detail.member_count}
                        userRole={detail.role}
                        onInvite={() => { setFocusInvite(true); setActiveTab('invitations') }}
                    />
                )}
                {activeTab === 'invitations' && <InvitationsTab familyId={detail.id} invitations={detail.invitations} focusInput={focusInvite} />}
                {activeTab === 'settings' && <SettingsTab family={settingsFamily} />}
            </div>
        </div>
    )
}

export default FamilyDetail
