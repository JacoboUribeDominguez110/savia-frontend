import { useNavigate } from 'react-router-dom'
import { Wallet, ArrowRight } from 'lucide-react'

import { usePocketsSummary } from '../../hooks/pockets/usePocketsSummary'

import PocketsLoader from '../../components/shared/loaders/PocketsLoader'

import { copFormatter } from '../../utils/format'

const ICON_CLASS = 'bg-gradient-to-br from-primary-400 to-accent-500 text-white'

const PocketsSummary = () => {
    const navigate = useNavigate()
    const { pockets, isLoading } = usePocketsSummary()

    return (
        <div className="flex flex-col space-y-4 h-full">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-secondary-900">Bolsillos</h2>
                    <p className="text-secondary-600">Total quincenal por bolsillo</p>
                </div>
                <button
                    onClick={() => navigate('/pockets')}
                    className="flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
                >
                    Ver todos
                    <ArrowRight size={15} />
                </button>
            </div>

            <div className="flex-1 bg-white rounded-xl shadow-sm border border-secondary-200 overflow-hidden flex flex-col min-h-0">
                {isLoading && <PocketsLoader />}

                {!isLoading && pockets.length === 0 && (
                    <p className="text-sm text-secondary-400 text-center py-6">Sin bolsillos registrados</p>
                )}

                {!isLoading && pockets.length > 0 && (
                    <div className="divide-y divide-secondary-100 flex-1 overflow-y-auto">
                        {pockets.map((pocket) => (
                            <div key={pocket.pocket_id} className="flex items-center gap-3 px-4 py-3 hover:bg-secondary-50 transition-colors">
                                <div className={`p-1.5 rounded-full shrink-0 ${ICON_CLASS}`}>
                                    <Wallet size={13} />
                                </div>
                                <span className="flex-1 text-sm font-medium text-secondary-800 truncate">{pocket.pocket_name}</span>
                                <div className="text-right shrink-0">
                                    <p className="text-sm font-semibold text-primary-600">
                                        {copFormatter.format(Number(pocket.total_value) / 2)}
                                    </p>
                                    <p className="text-xs text-secondary-400">
                                        {pocket.total_expenses} gasto{pocket.total_expenses !== '1' ? 's' : ''}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default PocketsSummary
