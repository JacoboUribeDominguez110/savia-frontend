import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts'
import { useUserPreferences } from '../../../profile/context/UserPreferencesContext'
import { useTheme } from '../../../settings/context/ThemeContext'
import type { BudgetGridItem, DebtGridItem, GoalGridItem } from '../../types/spending-analysis.types'

interface Props {
    budgetGrid: BudgetGridItem[]
    debtGrid:   DebtGridItem[]
    goalGrid:   GoalGridItem[]
}

const TYPE_COLOR = {
    budget: '#22c55e',
    debt:   '#f97316',
    goal:   '#8b5cf6',
}

const TYPE_LABEL = {
    budget: 'Presupuesto',
    debt:   'Deuda',
    goal:   'Objetivo',
}

const SpendingDestination = ({ budgetGrid, debtGrid, goalGrid }: Props) => {
    const { formatCurrency } = useUserPreferences()
    const { theme } = useTheme()
    const tickColor = theme === 'dark' ? '#e2e8f0' : '#475569'
    const [collapsed, setCollapsed] = useState(false)

    const data = [
        ...budgetGrid.map(b => ({ name: b.name, value: b.spent,              type: 'budget' as const })),
        ...debtGrid.map(d   => ({ name: d.name, value: d.paid_this_period,   type: 'debt'   as const })),
        ...goalGrid.map(g   => ({ name: g.name, value: g.saved_this_period,  type: 'goal'   as const })),
    ]
        .filter(item => item.value > 0)
        .sort((a, b) => b.value - a.value)

    if (data.length === 0) return null

    return (
        <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-5">
            <button
                onClick={() => setCollapsed(c => !c)}
                className="flex items-center justify-between w-full mb-4 text-left"
            >
                <h3 className="text-sm font-semibold text-secondary-900 dark:text-white uppercase tracking-wide">Destino del gasto</h3>
                <div className="flex items-center gap-3">
                    {!collapsed && (
                        <div className="flex items-center gap-3 text-xs text-secondary-400 dark:text-secondary-500">
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-primary-500 inline-block" />Presupuesto</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-400 inline-block" />Deuda</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-violet-500 inline-block" />Objetivo</span>
                        </div>
                    )}
                    {collapsed ? <ChevronDown size={15} className="text-secondary-400" /> : <ChevronUp size={15} className="text-secondary-400" />}
                </div>
            </button>

            {!collapsed && <ResponsiveContainer width="100%" height={data.length * 36 + 20}>
                <BarChart
                    data={data}
                    layout="vertical"
                    margin={{ top: 0, right: 60, left: 0, bottom: 0 }}
                    barSize={16}
                >
                    <XAxis type="number" hide />
                    <YAxis
                        type="category"
                        dataKey="name"
                        width={120}
                        tick={{ fontSize: 12, fill: tickColor }}
                        tickLine={false}
                        axisLine={false}
                    />
                    <Tooltip
                        cursor={{ fill: 'transparent' }}
                        content={({ active, payload }) => {
                            if (!active || !payload?.length) return null
                            const item = payload[0].payload as (typeof data)[number]
                            return (
                                <div className="bg-white dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 rounded-lg px-3 py-2 shadow-lg text-xs">
                                    <p className="font-medium text-secondary-800 dark:text-secondary-200 mb-0.5">{item.name}</p>
                                    <p className="text-secondary-500 dark:text-secondary-400">{TYPE_LABEL[item.type]}</p>
                                    <p className="font-semibold mt-1" style={{ color: TYPE_COLOR[item.type] }}>
                                        {formatCurrency(item.value)}
                                    </p>
                                </div>
                            )
                        }}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                        {data.map((entry, i) => (
                            <Cell key={i} fill={TYPE_COLOR[entry.type]} fillOpacity={0.85} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>}
        </div>
    )
}

export default SpendingDestination
