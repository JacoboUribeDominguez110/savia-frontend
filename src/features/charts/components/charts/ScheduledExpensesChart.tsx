import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
} from 'recharts'

import { useChartData } from '../../hooks/useCharts'
import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'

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

    const expenses = data as ScheduledExpenseItem[]
    const total = (details.total as number) ?? 0

    return (
        <div className="flex flex-col h-full">
            <div className="mb-6">
                <h2 className="text-xl font-semibold text-secondary-900 dark:text-white">Gastos programados</h2>
                <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1">
                    Total: <span className="font-medium text-secondary-700 dark:text-secondary-300">{formatCurrency(total)}</span>
                </p>
            </div>

            <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={expenses} margin={{ top: 4, right: 16, left: 16, bottom: 48 }}>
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
                        <Bar dataKey="amount" radius={[4, 4, 0, 0]} fill="#22c55e" maxBarSize={28} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}

export default ScheduledExpensesChart
