import { useState, useMemo } from 'react'
import { MapPin, CheckCircle2, ChevronRight, ChevronLeft, Trash2 } from 'lucide-react'
import Modal from '../../../components/shared/modal/Modal'
import { useOutings } from '../hooks/useOutings'
import OutingDrawer from './OutingDrawer'
import type { Outing } from '../types/outings.types'

interface Props {
    onClose: () => void
}

const currentMonthYear = () => new Date().toISOString().slice(0, 7)

const prevMonth = (my: string): string => {
    const [y, m] = my.split('-').map(Number)
    return new Date(y, m - 2, 1).toISOString().slice(0, 7)
}

const nextMonth = (my: string): string => {
    const [y, m] = my.split('-').map(Number)
    return new Date(y, m, 1).toISOString().slice(0, 7)
}

const monthLabel = (my: string): string => {
    const [y, m] = my.split('-').map(Number)
    return new Date(y, m - 1, 1).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })
}

const DAY_NAMES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

const OutingsListModal = ({ onClose }: Props) => {
    const { allOutings, deleteOuting } = useOutings()
    const [selectedOuting, setSelectedOuting] = useState<Outing | null>(null)
    const [selectedMonth, setSelectedMonth] = useState(currentMonthYear)

    const monthOutings = useMemo(
        () => allOutings.filter(o => o.date.slice(0, 7) === selectedMonth),
        [allOutings, selectedMonth]
    )

    const open = monthOutings.filter(o => o.status === 'open')
    const closed = monthOutings.filter(o => o.status === 'closed')

    const metrics = useMemo(() => {
        if (monthOutings.length === 0) return null

        const sorted = [...monthOutings].sort((a, b) => a.date.localeCompare(b.date))

        let avgFrequency: number | null = null
        if (sorted.length >= 2) {
            let totalGap = 0
            for (let i = 1; i < sorted.length; i++) {
                const a = new Date(sorted[i - 1].date + 'T00:00:00')
                const b = new Date(sorted[i].date + 'T00:00:00')
                totalGap += (b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24)
            }
            avgFrequency = Math.round(totalGap / (sorted.length - 1))
        }

        const dayCounts: Record<number, number> = {}
        for (const o of sorted) {
            const dow = new Date(o.date + 'T00:00:00').getDay()
            dayCounts[dow] = (dayCounts[dow] ?? 0) + 1
        }
        const maxCount = Math.max(...Object.values(dayCounts))
        const topDays = Object.entries(dayCounts)
            .filter(([, c]) => c === maxCount)
            .map(([d]) => DAY_NAMES[Number(d)])

        return { count: monthOutings.length, avgFrequency, topDays }
    }, [monthOutings])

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
                {/* Month navigation */}
                <div className="flex items-center justify-center gap-1">
                    <button
                        onClick={() => setSelectedMonth(prevMonth(selectedMonth))}
                        className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
                    >
                        <ChevronLeft size={15} className="text-secondary-500" />
                    </button>
                    <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300 w-44 text-center capitalize">
                        {monthLabel(selectedMonth)}
                    </span>
                    <button
                        onClick={() => setSelectedMonth(nextMonth(selectedMonth))}
                        disabled={selectedMonth >= currentMonthYear()}
                        className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                        <ChevronRight size={15} className="text-secondary-500" />
                    </button>
                </div>

                {/* Metrics */}
                {metrics && (
                    <div className="flex gap-2 flex-wrap">
                        <span className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 rounded-full text-xs font-medium">
                            {metrics.count} salida{metrics.count !== 1 ? 's' : ''}
                        </span>
                        {metrics.avgFrequency !== null && (
                            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300 rounded-full text-xs font-medium">
                                cada ~{metrics.avgFrequency} días
                            </span>
                        )}
                        <span className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300 rounded-full text-xs font-medium">
                            {metrics.topDays.join(' / ')}
                        </span>
                    </div>
                )}

                {/* Outings list */}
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

                {monthOutings.length === 0 && (
                    <p className="text-sm text-secondary-400 dark:text-secondary-500 text-center py-6">
                        Sin salidas en {monthLabel(selectedMonth)}.
                    </p>
                )}
            </div>
        </Modal>
    )
}

export default OutingsListModal
