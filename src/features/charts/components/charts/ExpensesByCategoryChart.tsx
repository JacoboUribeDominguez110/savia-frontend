import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts'

import { useChartData } from '../../hooks/useCharts'
import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'

import type { CategoryPieChartValue } from '../../../../types/charts.types'

interface ExpensesByCategoryChartProps {
    chartId: string
}

const ExpensesByCategoryChart = ({ chartId }: ExpensesByCategoryChartProps) => {
    const { data, details } = useChartData(chartId)
    const { formatCurrency } = useUserPreferences()

    const categories = data as CategoryPieChartValue[]
    const total = (details.total as number) ?? 0

    return (
        <div className="flex flex-col h-full">
            <div className="mb-6">
                <h2 className="text-xl font-semibold text-secondary-900 dark:text-white">Distribución por categoría</h2>
                <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1">
                    Total: <span className="font-medium text-secondary-700 dark:text-secondary-300">{formatCurrency(total)}</span>
                </p>
            </div>

            <div className="flex flex-col lg:flex-row items-start gap-8 flex-1">
                <div className="w-full lg:w-1/2 h-80">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={categories}
                                cx="50%"
                                cy="50%"
                                innerRadius={70}
                                outerRadius={120}
                                paddingAngle={3}
                                dataKey="amount"
                                isAnimationActive={false}
                            >
                                {categories.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={`var(--color-${entry.color})`} strokeWidth={0} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    borderRadius: '0.75rem',
                                    border: '1px solid #e2e8f0',
                                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                                }}
                            />
                            <Legend
                                iconType="circle"
                                iconSize={8}
                                formatter={(value) => (
                                    <span className="text-sm text-secondary-700 dark:text-secondary-200">{value}</span>
                                )}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                <div className="w-full lg:w-1/2">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-secondary-100 dark:border-secondary-700">
                                <th className="text-left py-2 font-medium text-secondary-500 dark:text-secondary-400">Categoría</th>
                                <th className="text-right py-2 font-medium text-secondary-500 dark:text-secondary-400">Monto</th>
                                <th className="text-right py-2 font-medium text-secondary-500 dark:text-secondary-400">%</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.map((item) => (
                                <tr key={item.name} className="border-b border-secondary-50 dark:border-secondary-700/50 hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-colors">
                                    <td className="py-2.5 flex items-center space-x-2">
                                        <span
                                            className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                                            style={{ backgroundColor: item.color }}
                                        />
                                        <span className="text-secondary-700 dark:text-secondary-300">{item.name}</span>
                                    </td>
                                    <td className="py-2.5 text-right font-medium text-secondary-800 dark:text-secondary-200">
                                        {formatCurrency(item.amount)}
                                    </td>
                                    <td className="py-2.5 text-right text-secondary-500 dark:text-secondary-400">
                                        {item.percentage.toFixed(1)}%
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

export default ExpensesByCategoryChart
