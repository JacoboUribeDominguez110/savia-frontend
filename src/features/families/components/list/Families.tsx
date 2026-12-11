import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Users, Plus, Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import FamilyCard from './FamilyCard'
import InvitationCard from './InvitationCard'
import CreateFamilyModal from './CreateFamilyModal'
import { useFamilies } from '../../hooks/useFamilies'
import type { Family, FamilyInvitation } from '../../types/families.types'

const Families = () => {
    const navigate = useNavigate()
    const [searchParams, setSearchParams] = useSearchParams()
    const { families, invitations: fetchedInvitations, isLoading, error } = useFamilies()
    const [invitations, setInvitations] = useState<FamilyInvitation[] | null>(null)
    const [showCreate, setShowCreate] = useState(false)
    const { t } = useTranslation()

    useEffect(() => {
        if (searchParams.get('create') === 'true') {
            setShowCreate(true)
            setSearchParams({}, { replace: true })
        }

        const handler = () => setShowCreate(true)
        window.addEventListener('families:open-create', handler)
        return () => window.removeEventListener('families:open-create', handler)
    }, [])

    const displayInvitations = invitations ?? fetchedInvitations

    const handleAccept = (id: string) =>
        setInvitations((invitations ?? fetchedInvitations).filter(i => i.id !== id))
    const handleDecline = (id: string) =>
        setInvitations((invitations ?? fetchedInvitations).filter(i => i.id !== id))
    const handleEnter = (family: Family) => navigate(`/families/${family.id}`)

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-secondary-900 dark:text-white">{t('families.title')}</h2>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-0.5">{t('families.subtitle')}</p>
                </div>
                <button
                    onClick={() => setShowCreate(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white text-sm font-medium transition-all duration-200 shadow-sm"
                >
                    <Plus size={15} />
                    {t('families.newFamily')}
                </button>
            </div>

            {isLoading && (
                <div className="flex items-center justify-center py-16">
                    <Loader2 size={24} className="animate-spin text-primary-500" />
                </div>
            )}

            {error && (
                <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {t('families.errorLoading')}
                </div>
            )}

            {!isLoading && !error && (
                <>
                    {displayInvitations.length > 0 && (
                        <section>
                            <div className="flex items-center gap-2 mb-3">
                                <h3 className="text-sm font-semibold text-secondary-700 dark:text-secondary-200">{t('families.pendingInvitations')}</h3>
                                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-accent-100 text-accent-700">
                                    {displayInvitations.length}
                                </span>
                            </div>
                            <div className="space-y-3">
                                {displayInvitations.map(inv => (
                                    <InvitationCard
                                        key={inv.id}
                                        invitation={inv}
                                        onAccept={handleAccept}
                                        onDecline={handleDecline}
                                    />
                                ))}
                            </div>
                        </section>
                    )}

                    <section>
                        <h3 className="text-sm font-semibold text-secondary-700 dark:text-secondary-200 mb-3">{t('families.myFamilies')}</h3>
                        {families.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {families.map(family => (
                                    <FamilyCard key={family.id} family={family} onEnter={handleEnter} />
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-3 py-16 text-center">
                                <div className="p-4 rounded-full bg-secondary-100 dark:bg-secondary-800">
                                    <Users size={28} className="text-secondary-400" />
                                </div>
                                <p className="text-secondary-500 dark:text-secondary-400 text-sm">{t('families.emptyState')}</p>
                                <button
                                    onClick={() => setShowCreate(true)}
                                    className="flex items-center gap-2 px-4 py-2 rounded-xl border border-primary-300 dark:border-primary-700 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 text-sm font-medium transition-colors"
                                >
                                    <Plus size={14} />
                                    {t('families.createFirst')}
                                </button>
                            </div>
                        )}
                    </section>
                </>
            )}
            <CreateFamilyModal isOpen={showCreate} onClose={() => setShowCreate(false)} />
        </div>
    )
}

export default Families
