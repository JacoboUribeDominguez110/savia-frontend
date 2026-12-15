import { useState } from 'react'
import { MapPin, ChevronRight, Trash2, TrendingDown, TrendingUp, HelpCircle } from 'lucide-react'
import { useEvents } from '../hooks/useEvents'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import EventDetailModal from './EventDetailModal'
import { useTutorial } from '../../tutorials/useTutorial'
import TutorialModal from '../../tutorials/TutorialModal'

const EventsList = () => {
    const { events, isLoading, eventsError, deleteEvent } = useEvents()
    const { formatCurrency } = useUserPreferences()
    const [selectedId, setSelectedId] = useState<string | null>(null)
    const selected = selectedId ? (events.find(e => e.id === selectedId) ?? null) : null
    const tutorial = useTutorial('events')

    const dateLabel = (d: string) =>
        new Date(d + 'T00:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })

    if (isLoading) return (
        <div className="py-16 text-center text-secondary-400 dark:text-secondary-500 text-sm">Cargando salidas...</div>
    )

    if (eventsError) return (
        <div className="py-8 px-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/40 rounded-2xl">
            <p className="text-sm font-medium text-red-700 dark:text-red-400 mb-1">Error al cargar salidas</p>
            <p className="text-xs text-red-600 dark:text-red-500 font-mono break-all">
                {eventsError instanceof Error ? eventsError.message : String(eventsError)}
            </p>
        </div>
    )

    return (
        <div className="space-y-4">
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-xl font-bold text-secondary-900 dark:text-white">Mis salidas</h2>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-0.5">
                        Eventos y ocasiones agrupados con sus gastos
                    </p>
                </div>
                <button
                    onClick={tutorial.open}
                    className="p-1.5 text-secondary-300 dark:text-secondary-600 hover:text-primary-500 dark:hover:text-primary-400 transition-colors"
                    title="Cómo usar Salidas"
                >
                    <HelpCircle size={18} />
                </button>
            </div>

            {tutorial.isOpen && tutorial.config && (
                <TutorialModal
                    config={tutorial.config}
                    step={tutorial.step}
                    onNext={tutorial.next}
                    onPrev={tutorial.prev}
                    onClose={tutorial.close}
                />
            )}

            {events.length === 0 ? (
                <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-200 dark:border-secondary-700 p-10 text-center">
                    <div className="inline-flex p-4 rounded-full bg-secondary-100 dark:bg-secondary-700 mb-4">
                        <MapPin size={28} className="text-secondary-400 dark:text-secondary-500" />
                    </div>
                    <p className="text-base font-medium text-secondary-700 dark:text-secondary-300 mb-1">Sin salidas registradas</p>
                    <p className="text-sm text-secondary-400 dark:text-secondary-500">
                        Selecciona transacciones en el módulo de movimientos para agruparlas como una salida.
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {events.map(event => {
                        const expenses = event.transactions.filter(t => t.type === 'expense')
                        const incomes = event.transactions.filter(t => t.type === 'income')
                        return (
                            <div key={event.id} className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-200 dark:border-secondary-700 overflow-hidden">
                                <div className="flex items-center gap-3 p-4">
                                    <div className="p-2.5 rounded-xl bg-primary-50 dark:bg-primary-900/20 shrink-0">
                                        <MapPin size={16} className="text-primary-600 dark:text-primary-400" />
                                    </div>
                                    <button className="flex-1 text-left min-w-0" onClick={() => setSelectedId(event.id)}>
                                        <p className="text-sm font-semibold text-secondary-900 dark:text-white truncate">{event.name}</p>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            <span className="text-xs text-secondary-400 dark:text-secondary-500">{dateLabel(event.date)}</span>
                                            <span className="text-xs text-secondary-300 dark:text-secondary-600">·</span>
                                            <span className="text-xs text-secondary-400 dark:text-secondary-500">
                                                {event.transaction_count} mov.
                                            </span>
                                        </div>
                                    </button>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <div className="text-right">
                                            {expenses.length > 0 && (
                                                <div className="flex items-center gap-1 justify-end">
                                                    <TrendingDown size={11} className="text-red-400" />
                                                    <span className="text-sm font-bold text-secondary-800 dark:text-secondary-200">
                                                        {formatCurrency(expenses.reduce((s, t) => s + t.value, 0))}
                                                    </span>
                                                </div>
                                            )}
                                            {incomes.length > 0 && (
                                                <div className="flex items-center gap-1 justify-end">
                                                    <TrendingUp size={11} className="text-emerald-400" />
                                                    <span className="text-xs text-emerald-600 dark:text-emerald-400">
                                                        +{formatCurrency(incomes.reduce((s, t) => s + t.value, 0))}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                        <button
                                            onClick={() => setSelectedId(event.id)}
                                            className="p-1.5 text-secondary-300 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors"
                                        >
                                            <ChevronRight size={15} />
                                        </button>
                                        <button
                                            onClick={() => deleteEvent(event.id)}
                                            className="p-1.5 text-secondary-300 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                                        >
                                            <Trash2 size={13} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {selected && (
                <EventDetailModal
                    event={selected}
                    allEvents={events}
                    onClose={() => setSelectedId(null)}
                />
            )}
        </div>
    )
}

export default EventsList
