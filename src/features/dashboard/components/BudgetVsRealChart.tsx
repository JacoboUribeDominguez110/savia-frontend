import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell } from 'recharts'
import { useSelector } from 'react-redux'

import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import { resolveColor } from '../../transactions/utils/spending-analysis.utils'
import { getMonthlySpending } from '../api/dashboard.api'
import type { RootState } from '../../../store'

interface CategoryBar {
    name: string
    amount: number
    color: string
}

const BudgetVsRealChart = () => {
    const { formatCurrency } = useUserPreferences()
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const [categories, setCategories] = useState<CategoryBar[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        if (!userId) return
        const load = async () => {
            try {
                const res = await getMonthlySpending(userId)
                if (res.success) {
                    const cats = (res.data.categories ?? [])
                        .filter(c => c.amount > 0)
                        .sort((a, b) => b.amount - a.amount)
                        .slice(0, 8)
                        .map((c, i) => {
                            const name = c.name?.length > 14 ? c.name.slice(0, 13) + '…' : (c.name ?? 'Sin categoría')
                            const color = (!c.name || c.name === 'Sin categoría') ? '#94a3b8' : resolveColor(c.color, i)
                            return { name, amount: c.amount, color }
                        })
                    setCategories(cats)
                }
            } catch {
                setCategories([])
            } finally {
                setIsLoading(false)
            }
        }
        load()
    }, [userId])

    if (isLoading) {
        return (
            <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-6 space-y-3">
                <div className="h-4 w-40 bg-secondary-100 dark:bg-secondary-700 rounded animate-pulse" />
                <div className="h-[200px] bg-secondary-100 dark:bg-secondary-700 rounded animate-pulse" />
            </div>
        )
    }

    if (categories.length === 0) return null

    return (
        <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-6">
            <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-4">
                Distribución por presupuesto
            </p>
            <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={categories}
                        layout="vertical"
                        margin={{ top: 0, right: 8, left: 0, bottom: 0 }}
                        barSize={14}
                    >
                        <XAxis
                            type="number"
                            tick={{ fontSize: 10, fill: '#94a3b8' }}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(v) => `$${(v / 1_000_000).toFixed(1)}M`}
                        />
                        <YAxis
                            type="category"
                            dataKey="name"
                            tick={{ fontSize: 11, fill: '#94a3b8' }}
                            axisLine={false}
                            tickLine={false}
                            width={90}
                        />
                        <Tooltip
                            formatter={(value) => [formatCurrency(Number(value)), 'Gasto']}
                            contentStyle={{
                                fontSize: 12,
                                borderRadius: 8,
                                border: '1px solid #e2e8f0',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                            }}
                            cursor={{ fill: 'rgba(0,0,0,0.04)' }}
                        />
                        <Bar dataKey="amount" radius={[0, 4, 4, 0]}>
                            {categories.map((entry, i) => (
                                <Cell key={i} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}

export default BudgetVsRealChart
