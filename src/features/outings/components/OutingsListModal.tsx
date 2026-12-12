import { useState } from 'react'
import { MapPin, CheckCircle2, ChevronRight, Trash2 } from 'lucide-react'
import Modal from '../../../components/shared/modal/Modal'
import { useOutings } from '../hooks/useOutings'
import OutingDrawer from './OutingDrawer'
import type { Outing } from '../types/outings.types'

interface Props {
    onClose: () => void
}

const OutingsListModal = ({ onClose }: Props) => {
    const { allOutings, deleteOuting } = useOutings()
    const [selectedOuting, setSelectedOuting] = useState<Outing | null>(null)

    const open = allOutings.filter(o => o.status === 'open')
    const closed = allOutings.filter(o => o.status === 'closed')

    if (selectedOuting) {
        return (
            <OutingDrawer
                isOpen
                outing={selectedOuting}
                onClose={() => setSelectedOuting(null)}
                onShowAll={() => setSelectedOuting(null)}
            />
        )
    }

    const dateLabel = (d: string) =>
        new Date(d + 'T00:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })

    const OutingRow = ({ o }: { o: Outing }) => (
        <div className="flex items-center gap-3 p-3 border border-secondary-100 dark:border-secondary-700 rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-800 transition-colors">
            <div className={`p-2 rounded-xl shrink-0 ${o.status === 'open' ? 'bg-primary-100 dark:bg-primary-900/30' : 'bg-secondary-100 dark:bg-secondary-700'}`}>
                {o.status === 'open'
                    ? <MapPin size={14} className="text-primary-600 dark:text-primary-400" />
                    : <CheckCircle2 size={14} className="text-secondary-500 dark:text-secondary-400" />
                }
            </div>
            <button className="flex-1 text-left min-w-0" onClick={() => o.status === 'open' && setSelectedOuting(o)}>
                <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">{o.name}</p>
                <p className="text-xs text-secondary-400 mt-0.5">
                    {dateLabel(o.date)} · {o.items.length} ítem{o.items.length !== 1 ? 's' : ''}
                </p>
            </button>
            {o.status === 'open' && (
                <button onClick={() => setSelectedOuting(o)} className="p-1.5 text-secondary-400 hover:text-primary-600 transition-colors shrink-0">
                    <ChevronRight size={15} />
                </button>
            )}
            {o.status === 'closed' && (
                <button
                    onClick={() => deleteOuting(o.id)}
                    className="p-1.5 text-secondary-400 hover:text-red-500 transition-colors shrink-0"
                >
                    <Trash2 size={13} />
                </button>
            )}
        </div>
    )

    return (
        <Modal isOpen title="Mis salidas" onClose={onClose}>
            <div className="space-y-4">
                {open.length > 0 && (
                    <div>
                        <p className="text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wider mb-2">Abiertas</p>
                        <div className="space-y-2">
                            {open.map(o => <OutingRow key={o.id} o={o} />)}
                        </div>
                    </div>
                )}

                {closed.length > 0 && (
                    <div>
                        <p className="text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wider mb-2">Cerradas</p>
                        <div className="space-y-2">
                            {closed.map(o => <OutingRow key={o.id} o={o} />)}
                        </div>
                    </div>
                )}

                {allOutings.length === 0 && (
                    <p className="text-sm text-secondary-400 dark:text-secondary-500 text-center py-6">
                        No tienes salidas registradas todavía.
                    </p>
                )}
            </div>
        </Modal>
    )
}

export default OutingsListModal
