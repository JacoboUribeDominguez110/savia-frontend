import { useState } from 'react'
import { MapPin, ChevronRight } from 'lucide-react'
import { useOutings } from '../hooks/useOutings'
import OutingDrawer from './OutingDrawer'
import OutingsListModal from './OutingsListModal'

const OutingReminder = () => {
    const { openOutings, activeOuting } = useOutings()
    const [showDrawer, setShowDrawer] = useState(false)
    const [showAll, setShowAll] = useState(false)

    if (openOutings.length === 0) return null

    return (
        <>
            <button
                onClick={() => setShowDrawer(true)}
                className="w-full flex items-center gap-3 p-3.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50 rounded-2xl hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors text-left"
            >
                <div className="p-2 bg-amber-100 dark:bg-amber-800/40 rounded-xl shrink-0">
                    <MapPin size={15} className="text-amber-600 dark:text-amber-400" />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
                        {openOutings.length === 1
                            ? `Salida abierta: ${openOutings[0].name}`
                            : `${openOutings.length} salidas abiertas`
                        }
                    </p>
                    <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">
                        Ciérrala antes de importar el extracto bancario
                    </p>
                </div>
                <ChevronRight size={15} className="text-amber-500 shrink-0" />
            </button>

            {activeOuting && showDrawer && (
                <OutingDrawer
                    isOpen={showDrawer}
                    outing={activeOuting}
                    onClose={() => setShowDrawer(false)}
                    onShowAll={() => { setShowDrawer(false); setShowAll(true) }}
                />
            )}
            {showAll && (
                <OutingsListModal onClose={() => setShowAll(false)} />
            )}
        </>
    )
}

export default OutingReminder
