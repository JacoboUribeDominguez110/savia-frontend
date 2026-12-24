import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react'

interface MonthPickerProps {
    value: string
    onChange: (value: string) => void
    className?: string
    disabled?: boolean
    clearable?: boolean
    placeholder?: string
    compact?: boolean
}

function getMonthLabel(year: number, monthIndex: number): string {
    return new Date(year, monthIndex, 1).toLocaleDateString('es-CO', { month: 'long' })
}

function formatDisplay(value: string): string {
    if (!value || !/^\d{4}-\d{2}$/.test(value)) return ''
    const [y, m] = value.split('-').map(Number)
    const label = new Date(y, m - 1, 1).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })
    return label.charAt(0).toUpperCase() + label.slice(1)
}

const MonthPicker = ({
    value,
    onChange,
    className,
    disabled,
    clearable,
    placeholder = 'Seleccionar mes',
    compact = false,
}: MonthPickerProps) => {
    const [open, setOpen] = useState(false)
    const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 })
    const triggerRef = useRef<HTMLButtonElement>(null)
    const dropdownRef = useRef<HTMLDivElement>(null)
    const today = new Date()
    const todayYear = today.getFullYear()
    const todayMonth = today.getMonth()

    const selectedYear = value && /^\d{4}-\d{2}$/.test(value) ? parseInt(value.split('-')[0]) : null
    const selectedMonth = value && /^\d{4}-\d{2}$/.test(value) ? parseInt(value.split('-')[1]) - 1 : null

    const [viewYear, setViewYear] = useState(() => selectedYear ?? todayYear)

    useEffect(() => {
        if (selectedYear) setViewYear(selectedYear)
    }, [value])

    const handleOpen = () => {
        if (triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect()
            setDropdownPos({ top: rect.bottom + 6, left: rect.left, width: rect.width })
        }
        setOpen(o => !o)
    }

    useEffect(() => {
        if (!open) return
        const handler = (e: MouseEvent) => {
            if (
                triggerRef.current && !triggerRef.current.contains(e.target as Node) &&
                dropdownRef.current && !dropdownRef.current.contains(e.target as Node)
            ) setOpen(false)
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [open])

    const handleSelect = (monthIndex: number) => {
        const mm = String(monthIndex + 1).padStart(2, '0')
        onChange(`${viewYear}-${mm}`)
        setOpen(false)
    }

    const displayValue = formatDisplay(value)

    const dropdown = open ? (
        <div
            ref={dropdownRef}
            style={{ position: 'fixed', top: dropdownPos.top, left: dropdownPos.left, minWidth: 240, zIndex: 9999 }}
            className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-200 dark:border-secondary-700 shadow-xl overflow-hidden"
        >
            {/* Year nav */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-secondary-100 dark:border-secondary-700">
                <button
                    type="button"
                    onClick={() => setViewYear(y => y - 1)}
                    className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
                >
                    <ChevronLeft size={14} className="text-secondary-500 dark:text-secondary-400" />
                </button>
                <span className="text-sm font-semibold text-secondary-900 dark:text-white">{viewYear}</span>
                <button
                    type="button"
                    onClick={() => setViewYear(y => y + 1)}
                    className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
                >
                    <ChevronRight size={14} className="text-secondary-500 dark:text-secondary-400" />
                </button>
            </div>

            {/* Month grid */}
            <div className="grid grid-cols-3 gap-1 p-3">
                {Array.from({ length: 12 }, (_, i) => {
                    const isSel = selectedYear === viewYear && selectedMonth === i
                    const isToday = todayYear === viewYear && todayMonth === i
                    return (
                        <button
                            key={i}
                            type="button"
                            onClick={() => handleSelect(i)}
                            className={`text-center text-xs py-2 rounded-lg capitalize transition-colors ${
                                isSel
                                    ? 'bg-primary-500 text-white font-semibold'
                                    : isToday
                                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-medium'
                                    : 'text-secondary-700 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700'
                            }`}
                        >
                            {getMonthLabel(viewYear, i).slice(0, 3)}
                        </button>
                    )
                })}
            </div>
        </div>
    ) : null

    return (
        <div className={`relative ${className ?? ''}`}>
            <div className="flex items-center gap-1">
                <button
                    ref={triggerRef}
                    type="button"
                    disabled={disabled}
                    onClick={handleOpen}
                    className={`flex-1 flex items-center gap-2 px-3 ${compact ? 'py-1.5' : 'py-2'} border border-secondary-200 dark:border-secondary-600 rounded-xl bg-white dark:bg-secondary-700 text-sm text-left hover:border-secondary-300 dark:hover:border-secondary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                    <CalendarDays size={14} className="text-secondary-400 shrink-0" />
                    <span className={displayValue ? 'text-secondary-700 dark:text-secondary-200' : 'text-secondary-400'}>
                        {displayValue || placeholder}
                    </span>
                </button>
                {clearable && value && (
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onChange('')}
                        className="p-2 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-200 transition-colors"
                    >
                        <X size={14} />
                    </button>
                )}
            </div>
            {createPortal(dropdown, document.body)}
        </div>
    )
}

export default MonthPicker
