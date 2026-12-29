import { useState } from 'react'
import {
    ComposedChart,
    Bar,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts'

import { useExpenses } from '../hooks/useExpenses'
import { useBudgetHistory } from '../hooks/useBudgetHistory'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'

type BudgetType = 'scheduled' | 'variable'

interface Selection {
    type: BudgetType
    id: number
    name: string
}

function formatMonthLabel(month: string): string {
    const [year, m] = month.split('-')
    const d = new Date(Number(year), Number(m) - 1, 1)
    const label = d.toLocaleDateString('es-CO', { month: 'short', year: '2-digit' })
    return label.charAt(0).toUpperCase() + label.slice(1)
}

function formatYAxis(value: number): string {
    if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`
    if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}k`
    return `$${value}`
}

function SkeletonChart() {
    return (
        <div className="space-y-3 mt-6 animate-pulse">
            <div className="h-4 w-48 bg-secondary-100 dark:bg-secondary-700 rounded" />
            <div className="h-[260px] bg-secondary-100 dark:bg-secondary-700 rounded-xl" />
        </div>
    )
}

const BudgetHistoryView = () => {
    const { formatCurrency } = useUserPreferences()
    const { scheduledExpenses, variableExpenses, isLoading: loadingExpenses } = useExpenses()
    const [selection, setSelection] = useState<Selection | null>(null)

    const { data: historyData, isLoading: loadingHistory } = useBudgetHistory(
        selection?.type ?? null,
        selection?.id ?? null,
    )

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value
        if (!val) { setSelection(null); return }
        const [type, idStr] = val.split(':') as [BudgetType, string]
        const id = Number(idStr)
        const name =
            type === 'scheduled'
                ? (scheduledExpenses.find(s => s.id === id)?.name ?? '')
                : (variableExpenses.find(v => v.id === id)?.name ?? '')
        setSelection({ type, id, name })
    }

    const chartData = (historyData ?? []).map(p => ({
        month: formatMonthLabel(p.month),
        planned: p.planned_amount,
        spent: p.actual_spent,
    }))

    return (
        <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-6 space-y-5">
            <div>
                <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-3">
                    Histórico por presupuesto
                </p>
                <select
                    value={selection ? `${selection.type}:${selection.id}` : ''}
                    onChange={handleChange}
                    disabled={loadingExpenses}
                    className="w-full sm:w-80 px-3 py-2 text-sm rounded-lg border border-secondary-200 dark:border-secondary-600 bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50"
                >
                    <option value="">Selecciona un presupuesto</option>
                    {scheduledExpenses.length > 0 && (
                        <optgroup label="Programados">
                            {scheduledExpenses.map(s => (
                                <option key={`scheduled:${s.id}`} value={`scheduled:${s.id}`}>
                                    {s.name}
                                </option>
                            ))}
                        </optgroup>
                    )}
                    {variableExpenses.length > 0 && (
                        <optgroup label="Variables">
                            {variableExpenses.map(v => (
                                <option key={`variable:${v.id}`} value={`variable:${v.id}`}>
                                    {v.name}
                                </option>
                            ))}
                        </optgroup>
                    )}
                </select>
            </div>

            {!selection && (
                <div className="flex items-center justify-center h-[220px] text-secondary-400 dark:text-secondary-500 text-sm">
                    Selecciona un presupuesto para ver su historial
                </div>
            )}

            {selection && loadingHistory && <SkeletonChart />}

            {selection && !loadingHistory && chartData.length > 0 && (
                <div className="h-[260px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                            <XAxis
                                dataKey="month"
                                tick={{ fontSize: 11, fill: '#94a3b8' }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <YAxis
                                tickFormatter={formatYAxis}
                                tick={{ fontSize: 11, fill: '#94a3b8' }}
                                axisLine={false}
                                tickLine={false}
                                width={56}
                            />
                            <Tooltip
                                formatter={(value: number | undefined, name: string | undefined) => [
                                    formatCurrency(value ?? 0),
                                    name === 'spent' ? 'Gastado' : 'Planificado',
                                ]}
                                contentStyle={{
                                    fontSize: 12,
                                    borderRadius: 8,
                                    border: '1px solid #e2e8f0',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                                }}
                                cursor={{ fill: 'rgba(0,0,0,0.04)' }}
                            />
                            <Legend
                                formatter={(value) => value === 'spent' ? 'Gastado' : 'Planificado'}
                                iconType="circle"
                                iconSize={8}
                                wrapperStyle={{ fontSize: 12, color: '#64748b' }}
                            />
                            <Bar dataKey="spent" fill="#f97316" radius={[4, 4, 0, 0]} maxBarSize={40} />
                            <Line
                                dataKey="planned"
                                stroke="#3b82f6"
                                strokeWidth={2}
                                strokeDasharray="4 3"
                                dot={{ r: 3, fill: '#3b82f6' }}
                                activeDot={{ r: 5 }}
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            )}

            {selection && !loadingHistory && chartData.length === 0 && (
                <div className="flex items-center justify-center h-[220px] text-secondary-400 dark:text-secondary-500 text-sm">
                    Sin datos históricos para este presupuesto
                </div>
            )}
        </div>
    )
}

export default BudgetHistoryView
