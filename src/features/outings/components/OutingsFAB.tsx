import { useState } from 'react'
import { Plus, MapPin, X, Zap, FileText } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useOutings } from '../hooks/useOutings'
import OutingDrawer from './OutingDrawer'
import OutingsListModal from './OutingsListModal'
import CreateOutingModal from './CreateOutingModal'
import QuickDraftModal from './QuickDraftModal'

const OutingsFAB = () => {
    const { activeOuting } = useOutings()
    const navigate = useNavigate()
    const [menuOpen, setMenuOpen] = useState(false)
    const [showDrawer, setShowDrawer] = useState(false)
    const [showAll, setShowAll] = useState(false)
    const [showCreate, setShowCreate] = useState(false)
    const [showQuick, setShowQuick] = useState(false)

    if (activeOuting) {
        return (
            <>
                {/* Active outing pill */}
                <div
                    className="fixed bottom-6 right-4 left-4 max-w-xs ml-auto z-40"
                    style={{ bottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}
                >
                    <button
                        onClick={() => setShowDrawer(true)}
                        className="w-full flex items-center gap-3 pl-4 pr-3 py-3 bg-primary-500 text-white rounded-2xl shadow-lg hover:bg-primary-600 active:bg-primary-700 transition-all"
                    >
                        <MapPin size={16} className="shrink-0" />
                        <span className="flex-1 text-sm font-medium text-left truncate">{activeOuting.name}</span>
                        <span className="w-7 h-7 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                            <Plus size={15} />
                        </span>
                    </button>
                </div>

                {showDrawer && (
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

    return (
        <>
            {/* Menu overlay */}
            {menuOpen && (
                <div
                    className="fixed inset-0 z-50"
                    onClick={() => setMenuOpen(false)}
                >
                    <div
                        className="fixed right-6 flex flex-col gap-2 items-end"
                        style={{ bottom: 'calc(5rem + env(safe-area-inset-bottom))' }}
                        onClick={e => e.stopPropagation()}
                    >
                        <button
                            onClick={() => { setMenuOpen(false); setShowCreate(true) }}
                            className="flex items-center gap-3 px-4 py-2.5 bg-white dark:bg-secondary-800 text-secondary-800 dark:text-secondary-200 rounded-2xl shadow-lg border border-secondary-100 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-sm font-medium"
                        >
                            <MapPin size={15} className="text-primary-500" />
                            Nueva salida
                        </button>
                        <button
                            onClick={() => { setMenuOpen(false); setShowQuick(true) }}
                            className="flex items-center gap-3 px-4 py-2.5 bg-white dark:bg-secondary-800 text-secondary-800 dark:text-secondary-200 rounded-2xl shadow-lg border border-secondary-100 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-sm font-medium"
                        >
                            <Zap size={15} className="text-amber-500" />
                            Gasto rápido
                        </button>
                        <button
                            onClick={() => { setMenuOpen(false); navigate('/drafts') }}
                            className="flex items-center gap-3 px-4 py-2.5 bg-white dark:bg-secondary-800 text-secondary-800 dark:text-secondary-200 rounded-2xl shadow-lg border border-secondary-100 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-sm font-medium"
                        >
                            <FileText size={15} className="text-secondary-500" />
                            Borradores
                        </button>
                    </div>
                </div>
            )}

            {/* FAB button */}
            <button
                onClick={() => setMenuOpen(o => !o)}
                aria-label="Registrar transacción"
                className="fixed z-40 w-14 h-14 bg-primary-500 hover:bg-primary-600 active:bg-primary-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all flex items-center justify-center"
                style={{ bottom: 'calc(1.5rem + env(safe-area-inset-bottom))', right: '1.5rem' }}
            >
                {menuOpen
                    ? <X size={22} />
                    : <Plus size={24} strokeWidth={2.5} />
                }
            </button>

            {showCreate && (
                <CreateOutingModal
                    onClose={() => setShowCreate(false)}
                    onCreated={() => setShowDrawer(true)}
                />
            )}
            <QuickDraftModal isOpen={showQuick} onClose={() => setShowQuick(false)} />
        </>
    )
}

export default OutingsFAB
