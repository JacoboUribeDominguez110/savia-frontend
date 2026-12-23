import { useState } from 'react'
import { MapPin, ChevronRight, ChevronLeft, Trash2, TrendingDown, TrendingUp, HelpCircle, ChevronDown, BarChart2, Calendar, Zap } from 'lucide-react'
import { useEvents } from '../hooks/useEvents'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import EventDetailModal from './EventDetailModal'
import { useTutorial } from '../../tutorials/useTutorial'
import TutorialModal from '../../tutorials/TutorialModal'
import type { EventWithTransactions } from '../types/events.types'

const MONTH_NAMES: Record<string, string> = {
    '01': 'Enero', '02': 'Febrero', '03': 'Marzo', '04': 'Abril',
    '05': 'Mayo', '06': 'Junio', '07': 'Julio', '08': 'Agosto',
    '09': 'Septiembre', '10': 'Octubre', '11': 'Noviembre', '12': 'Diciembre',
}

const DAY_NAMES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

function monthLabel(monthYear: string): string {
    const [year, month] = monthYear.split('-')
    return `${MONTH_NAMES[month] ?? month} ${year}`
}

function stepMonth(monthYear: string, delta: number): string {
    const [y, m] = monthYear.split('-').map(Number)
    const d = new Date(y, m - 1 + delta, 1)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function eventNetSpend(event: EventWithTransactions): number {
    return event.transactions
        .filter(t => t.type === 'expense')
        .reduce((s, t) => s + (t.value - t.total_reimbursed), 0)
}

interface StatsProps {
    events: EventWithTransactions[]
}

const StatsPanel = ({ events }: StatsProps) => {
    const { formatCurrency } = useUserPreferences()
    const [open, setOpen] = useState(false)

    if (events.length === 0) return null

    const totalNetSpend = events.reduce((s, e) => s + eventNetSpend(e), 0)
    const avgPerEvent   = totalNetSpend / events.length

    const mostExpensive = events.reduce<EventWithTransactions | null>((max, e) =>
        eventNetSpend(e) > (max ? eventNetSpend(max) : 0) ? e : max, null)

    const categoryTotals = events
        .flatMap(e => e.transactions.filter(t => t.type === 'expense'))
        .reduce<Record<string, number>>((acc, t) => {
            const key = t.category_name ?? 'Sin categoría'
            acc[key] = (acc[key] ?? 0) + (t.value - t.total_reimbursed)
            return acc
        }, {})
    const topCategories = Object.entries(categoryTotals)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3)

    // IDEA-104: days tendency
    const dayCounts = events.reduce<Record<number, number>>((acc, e) => {
        const day = new Date(e.date + 'T12:00:00').getDay()
        acc[day] = (acc[day] ?? 0) + 1
        return acc
    }, {})
    const topDays = Object.entries(dayCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 2)
        .map(([d]) => DAY_NAMES[Number(d)])

    // IDEA-104: frequency tendency (avg days between outings)
    const sortedDates = events
        .map(e => new Date(e.date + 'T12:00:00').getTime())
        .sort()
    const avgDays = sortedDates.length > 1
        ? Math.round((sortedDates[sortedDates.length - 1] - sortedDates[0]) / (1000 * 60 * 60 * 24) / (sortedDates.length - 1))
        : null

    return (
        <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-200 dark:border-secondary-700 overflow-hidden">
            <button
                type="button"
                onClick={() => setOpen(o => !o)}
                className="flex items-center gap-2 w-full px-4 py-3 hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-colors"
            >
                <BarChart2 size={15} className="text-primary-500 shrink-0" />
                <span className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 flex-1 text-left">Análisis del mes</span>
                <span className="text-xs text-secondary-400 dark:text-secondary-500">{events.length} salida{events.length !== 1 ? 's' : ''} · {formatCurrency(totalNetSpend)}</span>
                <ChevronDown size={14} className={`text-secondary-400 transition-transform duration-200 ${open ? '' : '-rotate-90'}`} />
            </button>

            {open && (
                <div className="px-4 pb-4 border-t border-secondary-100 dark:border-secondary-700 space-y-4 pt-3">
                    <div className="grid grid-cols-2 gap-3">
                        <div className="bg-secondary-50 dark:bg-secondary-700/50 rounded-xl p-3">
                            <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-0.5">Promedio por salida</p>
                            <p className="text-base font-bold text-secondary-900 dark:text-white">{formatCurrency(avgPerEvent)}</p>
                        </div>
                        {mostExpensive && (
                            <div className="bg-secondary-50 dark:bg-secondary-700/50 rounded-xl p-3">
                                <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-0.5">Salida más costosa</p>
                                <p className="text-sm font-bold text-secondary-900 dark:text-white truncate">{mostExpensive.name}</p>
                                <p className="text-xs text-secondary-400 dark:text-secondary-500">{formatCurrency(eventNetSpend(mostExpensive))}</p>
                            </div>
                        )}
                        {topDays.length > 0 && (
                            <div className="bg-secondary-50 dark:bg-secondary-700/50 rounded-xl p-3 flex items-start gap-2">
                                <Calendar size={13} className="text-primary-400 mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-0.5">Días habituales</p>
                                    <p className="text-sm font-bold text-secondary-900 dark:text-white">{topDays.join(' · ')}</p>
                                </div>
                            </div>
                        )}
                        {avgDays !== null && (
                            <div className="bg-secondary-50 dark:bg-secondary-700/50 rounded-xl p-3 flex items-start gap-2">
                                <Zap size={13} className="text-amber-400 mt-0.5 shrink-0" />
                                <div>
                                    <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-0.5">Frecuencia media</p>
                                    <p className="text-sm font-bold text-secondary-900 dark:text-white">c/{avgDays} días</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {topCategories.length > 0 && (
                        <div>
                            <p className="text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wider mb-2">Categorías frecuentes</p>
                            <div className="space-y-1.5">
                                {topCategories.map(([name, amount]) => (
                                    <div key={name} className="flex items-center justify-between gap-2">
                                        <span className="text-xs text-secondary-700 dark:text-secondary-300 truncate">{name}</span>
                                        <span className="text-xs font-medium text-secondary-500 dark:text-secondary-400 shrink-0">{formatCurrency(amount)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

const EventsList = () => {
    const { events, isLoading, eventsError, deleteEvent } = useEvents()
    const { formatCurrency } = useUserPreferences()
    const [selectedId, setSelectedId] = useState<string | null>(null)
    const [currentMonth, setCurrentMonth] = useState(() => new Date().toISOString().slice(0, 7))
    const selected = selectedId ? (events.find(e => e.id === selectedId) ?? null) : null
    const tutorial = useTutorial('events')

    const monthEvents = events.filter(e => e.date.slice(0, 7) === currentMonth)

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

            {/* Month navigation */}
            <div className="flex items-center justify-between bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 px-4 py-2.5">
                <button
                    onClick={() => setCurrentMonth(m => stepMonth(m, -1))}
                    className="p-1.5 rounded-lg text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
                >
                    <ChevronLeft size={16} />
                </button>
                <span className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 capitalize">
                    {monthLabel(currentMonth)}
                </span>
                <button
                    onClick={() => setCurrentMonth(m => stepMonth(m, 1))}
                    className="p-1.5 rounded-lg text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
                >
                    <ChevronRight size={16} />
                </button>
            </div>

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
                <>
                    <StatsPanel events={monthEvents} />

                    {monthEvents.length === 0 ? (
                        <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-200 dark:border-secondary-700 p-8 text-center">
                            <p className="text-sm text-secondary-400 dark:text-secondary-500">Sin salidas en {monthLabel(currentMonth)}</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {monthEvents.map(event => {
                                const expenses = event.transactions.filter(t => t.type === 'expense')
                                const incomes  = event.transactions.filter(t => t.type === 'income')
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
                </>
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
