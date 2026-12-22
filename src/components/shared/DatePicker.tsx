import { useState, useRef, useEffect } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'

interface DatePickerProps {
    value: string
    onChange: (value: string) => void
    className?: string
    disabled?: boolean
}

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const DAYS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do']

function parseLocal(s: string): Date | null {
    if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null
    const [y, m, d] = s.split('-').map(Number)
    return new Date(y, m - 1, d)
}

function toYYYYMMDD(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const DatePicker = ({ value, onChange, className, disabled }: DatePickerProps) => {
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLDivElement>(null)
    const selected = parseLocal(value)
    const today = new Date()

    const [viewYear, setViewYear] = useState(() => selected?.getFullYear() ?? today.getFullYear())
    const [viewMonth, setViewMonth] = useState(() => selected?.getMonth() ?? today.getMonth())

    useEffect(() => {
        if (selected) {
            setViewYear(selected.getFullYear())
            setViewMonth(selected.getMonth())
        }
    }, [value])

    useEffect(() => {
        if (!open) return
        const handler = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [open])

    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
    const firstDow = (() => { const d = new Date(viewYear, viewMonth, 1).getDay(); return d === 0 ? 6 : d - 1 })()
    const totalCells = Math.ceil((firstDow + daysInMonth) / 7) * 7

    const prevMonth = () => viewMonth === 0 ? (setViewMonth(11), setViewYear(y => y - 1)) : setViewMonth(m => m - 1)
    const nextMonth = () => viewMonth === 11 ? (setViewMonth(0), setViewYear(y => y + 1)) : setViewMonth(m => m + 1)

    const handleDay = (day: number) => {
        onChange(toYYYYMMDD(new Date(viewYear, viewMonth, day)))
        setOpen(false)
    }

    const displayValue = selected
        ? selected.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })
        : 'Seleccionar fecha'

    return (
        <div ref={ref} className={`relative ${className ?? ''}`}>
            <button
                type="button"
                disabled={disabled}
                onClick={() => setOpen(o => !o)}
                className="w-full flex items-center gap-2 px-3 py-2.5 border border-secondary-200 dark:border-secondary-600 rounded-xl bg-white dark:bg-secondary-700 text-sm text-left hover:border-secondary-300 dark:hover:border-secondary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <CalendarDays size={14} className="text-secondary-400 shrink-0" />
                <span className={selected ? 'text-secondary-700 dark:text-secondary-200' : 'text-secondary-400'}>
                    {displayValue}
                </span>
            </button>

            {open && (
                <div className="absolute z-50 mt-1.5 left-0 bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-200 dark:border-secondary-700 shadow-xl overflow-hidden min-w-[264px]">
                    {/* Month nav */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-secondary-100 dark:border-secondary-700">
                        <button type="button" onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors">
                            <ChevronLeft size={14} className="text-secondary-500 dark:text-secondary-400" />
                        </button>
                        <span className="text-sm font-semibold text-secondary-900 dark:text-white capitalize">
                            {MONTHS[viewMonth]} {viewYear}
                        </span>
                        <button type="button" onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors">
                            <ChevronRight size={14} className="text-secondary-500 dark:text-secondary-400" />
                        </button>
                    </div>

                    {/* Day headers */}
                    <div className="grid grid-cols-7 px-3 pt-2.5 pb-1">
                        {DAYS.map(d => (
                            <div key={d} className="text-center text-[11px] font-medium text-secondary-400 dark:text-secondary-500">{d}</div>
                        ))}
                    </div>

                    {/* Day cells */}
                    <div className="grid grid-cols-7 px-3 pb-3 gap-y-0.5">
                        {Array.from({ length: totalCells }, (_, i) => {
                            const day = i - firstDow + 1
                            const inMonth = day >= 1 && day <= daysInMonth
                            const isSel = inMonth && selected &&
                                selected.getFullYear() === viewYear &&
                                selected.getMonth() === viewMonth &&
                                selected.getDate() === day
                            const isToday = inMonth &&
                                today.getFullYear() === viewYear &&
                                today.getMonth() === viewMonth &&
                                today.getDate() === day

                            return (
                                <button
                                    key={i}
                                    type="button"
                                    disabled={!inMonth}
                                    onClick={() => inMonth && handleDay(day)}
                                    className={`text-center text-sm py-1.5 rounded-lg transition-colors ${
                                        !inMonth ? 'invisible pointer-events-none' :
                                        isSel ? 'bg-primary-500 text-white font-semibold' :
                                        isToday ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-medium' :
                                        'text-secondary-700 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700'
                                    }`}
                                >
                                    {inMonth ? day : ''}
                                </button>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}

export default DatePicker
