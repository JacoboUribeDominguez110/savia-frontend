import { useState } from 'react'
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
    Cell,
} from 'recharts'
import { ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { useChartData } from '../../hooks/useCharts'
import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'
import { resolveColor } from '../../../transactions/utils/spending-analysis.utils'

import type { ScheduledExpenseItem } from '../../../../types/charts.types'

interface ScheduledExpensesChartProps {
    chartId: string
}

interface YAxisTickProps {
    x: string | number
    y: string | number
    payload: { value: number }
    formatFn: (n: number) => string
}

const MirroredYAxisTick = ({ x, y, payload, formatFn }: YAxisTickProps) => {
    if (payload.value === 0) return null

    const label = formatFn(payload.value)
    const padX = 6
    const padY = 3
    const width = label.length * 5.25 + padX * 2
    const height = 16 + padY * 2

    return (
        <g transform={`translate(${Number(x)},${Number(y)})`}>
            <rect
                x={2}
                y={-(height / 2)}
                width={width}
                height={height}
                rx={6}
                fill="white"
                fillOpacity={0.8}
                stroke="#e2e8f0"
                strokeWidth={1}
            />
            <text
                x={padX + 2}
                y={0}
                dominantBaseline="middle"
                fontSize={11}
                fill="#475569"
            >
                {label}
            </text>
        </g>
    )
}

const ScheduledExpensesChart = ({ chartId }: ScheduledExpensesChartProps) => {
    const { data, details } = useChartData(chartId)
    const { formatCurrency } = useUserPreferences()
    const navigate = useNavigate()
    const [hiddenIds, setHiddenIds] = useState<Set<number>>(new Set())

    const expenses = data as ScheduledExpenseItem[]
    const total = (details.total as number) ?? 0

    const toggle = (id: number) => {
        setHiddenIds(prev => {
            const next = new Set(prev)
            if (next.has(id)) next.delete(id)
            else next.add(id)
            return next
        })
    }

    const visibleExpenses = expenses.filter(e => !hiddenIds.has(e.id))
    const visibleTotal = visibleExpenses.reduce((sum, e) => sum + e.amount, 0)
    const isFiltered = hiddenIds.size > 0

    return (
        <div className="flex flex-col h-full">
            <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-xl font-semibold text-secondary-900 dark:text-white">Gastos programados</h2>
                <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1">
                    {isFiltered ? (
                        <>
                            Mostrando{' '}
                            <span className="font-medium text-secondary-700 dark:text-secondary-300">{formatCurrency(visibleTotal)}</span>
                            {' '}de{' '}
                            <span className="font-medium text-secondary-700 dark:text-secondary-300">{formatCurrency(total)}</span>
                        </>
                    ) : (
                        <>Total: <span className="font-medium text-secondary-700 dark:text-secondary-300">{formatCurrency(total)}</span></>
                    )}
                </p>
                </div>
                <button
                    onClick={() => navigate('/expenses')}
                    className="flex items-center gap-1 text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors shrink-0 mt-0.5"
                >
                    Ver detalle
                    <ArrowRight size={12} />
                </button>
            </div>

            <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={visibleExpenses} margin={{ top: 4, right: 16, left: 16, bottom: 48 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis
                            dataKey="name"
                            tickFormatter={(value: string) => value.slice(0, 7)}
                            tick={{ fontSize: 12, fill: '#64748b', dy: 10 }}
                            tickLine={false}
                            interval={0}
                        />
                        <YAxis
                            tick={(props) => <MirroredYAxisTick {...props} formatFn={formatCurrency} />}
                            tickLine={false}
                            mirror={true}
                            width={90}
                            axisLine={false}
                        />
                        <Tooltip
                            formatter={(value) => [formatCurrency(Number(value)), 'Monto']}
                            contentStyle={{
                                borderRadius: '0.75rem',
                                border: '1px solid #e2e8f0',
                                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                            }}
                        />
                        <Bar dataKey="amount" radius={[4, 4, 0, 0]} maxBarSize={28}>
                            {visibleExpenses.map((entry, index) => (
                                <Cell
                                    key={`cell-${entry.id}`}
                                    fill={resolveColor(entry.category_color, index)}
                                />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {expenses.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                    {expenses.map((expense, index) => {
                        const isHidden = hiddenIds.has(expense.id)
                        const color = resolveColor(expense.category_color, index)
                        return (
                            <button
                                key={expense.id}
                                onClick={() => toggle(expense.id)}
                                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium transition-all ${
                                    isHidden
                                        ? 'opacity-40 border-secondary-200 dark:border-secondary-700 text-secondary-400 dark:text-secondary-500'
                                        : 'border-secondary-200 dark:border-secondary-700 text-secondary-700 dark:text-secondary-300 hover:border-secondary-300 dark:hover:border-secondary-600'
                                }`}
                            >
                                <span
                                    className="w-2 h-2 rounded-full shrink-0"
                                    style={{ backgroundColor: isHidden ? '#94a3b8' : color }}
                                />
                                <span className={isHidden ? 'line-through' : ''}>{expense.name}</span>
                            </button>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default ScheduledExpensesChart
