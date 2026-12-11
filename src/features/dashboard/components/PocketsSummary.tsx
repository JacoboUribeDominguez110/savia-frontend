import { useNavigate } from 'react-router-dom'
import { Wallet, ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { usePocketsSummary } from '../hooks/usePocketsSummary'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'

const PocketsSummary = () => {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const { pockets, isLoading } = usePocketsSummary()
    const { formatCurrency } = useUserPreferences()

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">{t('pockets.title')}</p>
                <button
                    onClick={() => navigate('/pockets')}
                    className="flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-500 transition-colors"
                >
                    Ver todos
                    <ArrowRight size={13} />
                </button>
            </div>

            {isLoading && (
                <div className="flex gap-3 overflow-x-auto pb-1">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="shrink-0 w-44 h-24 bg-secondary-100 dark:bg-secondary-800 rounded-xl animate-pulse" />
                    ))}
                </div>
            )}

            {!isLoading && pockets.length === 0 && (
                <p className="text-sm text-secondary-400 py-4">Sin bolsillos registrados</p>
            )}

            {!isLoading && pockets.length > 0 && (
                <div className="flex gap-3 overflow-x-auto pb-1">
                    {pockets.map(pocket => (
                        <div
                            key={pocket.pocket_id}
                            className="shrink-0 w-44 bg-secondary-900 rounded-xl px-4 py-3.5 flex flex-col justify-between gap-3"
                        >
                            <div className="flex items-center justify-between">
                                <div className="p-1.5 rounded-lg bg-white/10">
                                    <Wallet size={13} className="text-primary-400" />
                                </div>
                                <span className="text-xs text-white/30">
                                    {pocket.total_expenses} gasto{pocket.total_expenses !== '1' ? 's' : ''}
                                </span>
                            </div>
                            <div>
                                <p className="text-xs text-white/40 truncate mb-0.5">{pocket.pocket_name}</p>
                                <p className="text-base font-bold text-white truncate">
                                    {formatCurrency(Number(pocket.total_value) / 2)}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default PocketsSummary
