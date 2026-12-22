import { useState, useEffect } from 'react'
import { Plus, Trash2, TrendingUp, TrendingDown } from 'lucide-react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import type { RootState } from '../../../store'

interface IncomeSource {
    id: string
    name: string
    value: string
    locked?: boolean
}

interface Props {
    monthYear: string
    totalPlanned: number
    fixedPlanned?: number
}

const storageKey = (my: string) => `savia_plan_incomes_${my}`

const IncomeDistributor = ({ monthYear, totalPlanned, fixedPlanned = 0 }: Props) => {
    const salary = useSelector((state: RootState) => state.salary.salary)
    const { formatCurrency } = useUserPreferences()
    const navigate = useNavigate()

    const [sources, setSources] = useState<IncomeSource[]>(() => {
        try {
            const stored = localStorage.getItem(storageKey(monthYear))
            if (stored) return JSON.parse(stored) as IncomeSource[]
        } catch { /* noop */ }
        return []
    })

    useEffect(() => {
        try {
            const stored = localStorage.getItem(storageKey(monthYear))
            if (stored) {
                setSources(JSON.parse(stored) as IncomeSource[])
                return
            }
        } catch { /* noop */ }

        if (salary?.amount) {
            const initial: IncomeSource[] = [{
                id: 'salary',
                name: 'Salario base',
                value: String(parseFloat(salary.amount)),
                locked: true,
            }]
            setSources(initial)
            try { localStorage.setItem(storageKey(monthYear), JSON.stringify(initial)) } catch { /* noop */ }
        } else {
            setSources([])
        }
    }, [monthYear, salary])

    const persist = (next: IncomeSource[]) => {
        setSources(next)
        try { localStorage.setItem(storageKey(monthYear), JSON.stringify(next)) } catch { /* noop */ }
    }

    const updateSource = (id: string, field: 'name' | 'value', val: string) =>
        persist(sources.map(s => s.id === id ? { ...s, [field]: val } : s))

    const removeSource = (id: string) =>
        persist(sources.filter(s => s.id !== id))

    const addSource = () =>
        persist([...sources, { id: crypto.randomUUID(), name: '', value: '' }])

    const totalIncome = sources.reduce((s, src) => s + (Number(src.value) || 0), 0)
    const surplus = totalIncome - totalPlanned
    const isPositive = surplus >= 0
    const pct = totalIncome > 0 ? Math.min((totalPlanned / totalIncome) * 100, 100) : 0
    const barColor = pct >= 100 ? 'bg-red-400' : pct > 80 ? 'bg-amber-400' : 'bg-primary-500 dark:bg-primary-400'
    const availableForVisible = totalIncome - fixedPlanned
    const showAvailable = fixedPlanned > 0 && totalIncome > 0

    if (sources.length === 0) {
        return (
            <div className="bg-secondary-50 dark:bg-secondary-700/30 rounded-2xl border border-dashed border-secondary-200 dark:border-secondary-600 p-4 text-center space-y-1.5">
                <p className="text-sm text-secondary-500 dark:text-secondary-400">¿Cuánto vas a recibir este mes?</p>
                <button
                    type="button"
                    onClick={addSource}
                    className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
                >
                    + Declarar ingresos
                </button>
                {!salary?.amount && (
                    <p className="text-xs text-secondary-400 dark:text-secondary-500">
                        ¿Tienes un salario fijo?{' '}
                        <button
                            type="button"
                            onClick={() => navigate('/profile')}
                            className="text-primary-500 dark:text-primary-400 underline hover:no-underline"
                        >
                            Regístralo en Perfil
                        </button>
                        {' '}para pre-llenarlo aquí.
                    </p>
                )}
            </div>
        )
    }

    return (
        <div className="bg-white dark:bg-secondary-800 rounded-2xl border border-secondary-100 dark:border-secondary-700 overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 border-b border-secondary-100 dark:border-secondary-700 bg-secondary-50 dark:bg-secondary-700/50 flex items-center justify-between">
                <span className="text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">
                    Ingresos del mes
                </span>
                {totalIncome > 0 && (
                    <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                        {formatCurrency(totalIncome)}
                    </span>
                )}
            </div>

            {/* Income rows */}
            <div className="divide-y divide-secondary-50 dark:divide-secondary-700/50">
                {sources.map(src => (
                    <div key={src.id} className="flex items-center gap-2 px-4 py-2.5">
                        <input
                            type="text"
                            placeholder="Concepto"
                            value={src.name}
                            onChange={e => updateSource(src.id, 'name', e.target.value)}
                            className="flex-1 text-sm bg-transparent text-secondary-900 dark:text-white placeholder-secondary-400 focus:outline-none min-w-0"
                        />
                        <input
                            type="number"
                            placeholder="0"
                            min="0"
                            value={src.value}
                            onChange={e => updateSource(src.id, 'value', e.target.value)}
                            className="w-32 px-2 py-1 text-sm text-right border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                        />
                        {!src.locked ? (
                            <button
                                type="button"
                                onClick={() => removeSource(src.id)}
                                className="p-1 text-secondary-300 dark:text-secondary-500 hover:text-red-500 transition-colors flex-shrink-0"
                            >
                                <Trash2 size={14} />
                            </button>
                        ) : (
                            <div className="w-6 flex-shrink-0" />
                        )}
                    </div>
                ))}
            </div>

            {/* Add row */}
            <div className="px-4 py-2.5 border-t border-secondary-100 dark:border-secondary-700">
                <button
                    type="button"
                    onClick={addSource}
                    className="flex items-center gap-1.5 text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
                >
                    <Plus size={13} /> Agregar ingreso
                </button>
            </div>

            {/* Balance indicator */}
            {totalIncome > 0 && (
                <div className="px-4 py-3 border-t border-secondary-100 dark:border-secondary-700 space-y-2">
                    <div className="flex items-center justify-between text-xs text-secondary-500 dark:text-secondary-400">
                        <span>Planificado</span>
                        <span className="font-medium text-secondary-700 dark:text-secondary-300">
                            {formatCurrency(totalPlanned)}
                        </span>
                    </div>
                    <div className="w-full bg-secondary-100 dark:bg-secondary-700 rounded-full h-2 overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                            style={{ width: `${pct}%` }}
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-secondary-500 dark:text-secondary-400">
                            {isPositive ? 'Sin asignar' : 'Déficit'}
                        </span>
                        <span className={`flex items-center gap-1 text-sm font-semibold ${isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-500'}`}>
                            {isPositive
                                ? <TrendingDown size={13} />
                                : <TrendingUp size={13} />
                            }
                            {formatCurrency(Math.abs(surplus))}
                        </span>
                    </div>
                    {showAvailable && (
                        <div className="flex items-center justify-between pt-1 border-t border-secondary-100 dark:border-secondary-700 mt-1">
                            <span className="text-xs text-secondary-500 dark:text-secondary-400">Disponible para planificar</span>
                            <span className={`text-sm font-semibold ${availableForVisible >= 0 ? 'text-primary-600 dark:text-primary-400' : 'text-red-500'}`}>
                                {formatCurrency(Math.abs(availableForVisible))}
                            </span>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export default IncomeDistributor
