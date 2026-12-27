import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Filter, Check, X, ChevronDown } from 'lucide-react'

export type FilterType = 'budget' | 'goal' | 'debt' | 'category'

export interface ActiveFilter {
    type: FilterType
    id: string
}

interface FilterOption {
    id: string
    name: string
}

interface FilterPopoverProps {
    activeFilter: ActiveFilter | null
    onChange: (filter: ActiveFilter | null) => void
    budgets: FilterOption[]
    goals: FilterOption[]
    debts: FilterOption[]
    categories: FilterOption[]
}

const TAB_LABELS: Record<FilterType, string> = {
    budget: 'Presupuesto',
    goal: 'Objetivo',
    debt: 'Deuda',
    category: 'Categoría',
}

const BADGE_COLORS: Record<FilterType, string> = {
    budget: 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800 text-primary-700 dark:text-primary-300',
    goal: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300',
    debt: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300',
    category: 'bg-teal-50 dark:bg-teal-900/20 border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300',
}

const EMPTY_LABELS: Record<FilterType, string> = {
    budget: 'Sin presupuestos en este período',
    goal: 'Sin objetivos',
    debt: 'Sin deudas',
    category: 'Sin categorías en este período',
}

const FilterPopover = ({ activeFilter, onChange, budgets, goals, debts, categories }: FilterPopoverProps) => {
    const [open, setOpen] = useState(false)
    const [tab, setTab] = useState<FilterType>(activeFilter?.type ?? 'budget')
    const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0 })
    const triggerRef = useRef<HTMLDivElement>(null)
    const dropdownRef = useRef<HTMLDivElement>(null)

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

    const optionsMap: Record<FilterType, FilterOption[]> = { budget: budgets, goal: goals, debt: debts, category: categories }

    const handleSelect = (type: FilterType, id: string) => {
        if (activeFilter?.type === type && activeFilter.id === id) {
            onChange(null)
        } else {
            onChange({ type, id })
        }
        setOpen(false)
    }

    const handleOpenToggle = () => {
        if (triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect()
            setDropdownPos({ top: rect.bottom + 6, left: rect.left })
        }
        if (activeFilter) setTab(activeFilter.type)
        setOpen(o => !o)
    }

    const activeName = activeFilter
        ? optionsMap[activeFilter.type].find(o => o.id === activeFilter.id)?.name ?? '...'
        : null

    const dropdown = open ? (
        <div
            ref={dropdownRef}
            style={{ position: 'fixed', top: dropdownPos.top, left: dropdownPos.left, zIndex: 9999 }}
            className="w-80 bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-200 dark:border-secondary-700 shadow-xl overflow-hidden"
        >
            <div className="flex border-b border-secondary-100 dark:border-secondary-700">
                {(['budget', 'goal', 'debt', 'category'] as FilterType[]).map(t => (
                    <button
                        key={t}
                        type="button"
                        onClick={() => setTab(t)}
                        className={`flex-1 py-2.5 text-xs font-medium transition-colors ${
                            tab === t
                                ? 'text-primary-600 dark:text-primary-400 border-b-2 border-primary-500'
                                : 'text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-200'
                        }`}
                    >
                        {TAB_LABELS[t]}
                    </button>
                ))}
            </div>

            <div className="max-h-52 overflow-y-auto py-1">
                {optionsMap[tab].length === 0 ? (
                    <p className="text-xs text-secondary-400 dark:text-secondary-500 text-center py-5">{EMPTY_LABELS[tab]}</p>
                ) : (
                    optionsMap[tab].map(opt => {
                        const isActive = activeFilter?.type === tab && activeFilter.id === opt.id
                        return (
                            <button
                                key={opt.id}
                                type="button"
                                onClick={() => handleSelect(tab, opt.id)}
                                className={`w-full flex items-center gap-2.5 px-4 py-2 text-sm text-left transition-colors ${
                                    isActive
                                        ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                                        : 'text-secondary-700 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700'
                                }`}
                            >
                                <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                    isActive
                                        ? 'border-primary-500 bg-primary-500'
                                        : 'border-secondary-300 dark:border-secondary-600'
                                }`}>
                                    {isActive && <Check size={9} className="text-white" />}
                                </span>
                                <span className="truncate">{opt.name}</span>
                            </button>
                        )
                    })
                )}
            </div>
        </div>
    ) : null

    return (
        <div ref={triggerRef} className="relative">
            {activeFilter ? (
                <div className={`inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-xl border text-xs font-medium ${BADGE_COLORS[activeFilter.type]}`}>
                    <button type="button" onClick={handleOpenToggle} className="flex items-center gap-1">
                        <span className="truncate max-w-[80px]">{activeName}</span>
                        <ChevronDown size={10} className="shrink-0 opacity-70" />
                    </button>
                    <button
                        type="button"
                        onClick={() => onChange(null)}
                        className="p-0.5 hover:opacity-70 transition-opacity ml-0.5"
                    >
                        <X size={11} />
                    </button>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={handleOpenToggle}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-secondary-200 dark:border-secondary-700 text-secondary-500 dark:text-secondary-400 text-sm font-medium hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
                >
                    <Filter size={13} />
                    <span>Filtrar</span>
                </button>
            )}

            {createPortal(dropdown, document.body)}
        </div>
    )
}

export default FilterPopover
