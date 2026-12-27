import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid, ReferenceLine } from 'recharts'
import { useSelector } from 'react-redux'

import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import webServices from '../../../utils/webservices'
import type { ApiResponse } from '../../../types/api'
import type { RootState } from '../../../store'

interface SurplusPoint {
    month: string
    income: number
    expenses: number
    surplus: number
}

const monthAbbr = (monthStr: string) => {
    const [year, month] = monthStr.split('-').map(Number)
    return new Intl.DateTimeFormat('es-CO', { month: 'short' }).format(new Date(year, month - 1))
}

const SurplusEvolutionChart = () => {
    const { formatCurrency } = useUserPreferences()
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const [data, setData] = useState<SurplusPoint[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        if (!userId) return
        const load = async () => {
            try {
                const res = await webServices.GetData<ApiResponse<SurplusPoint[]>>({
                    endpoint: `/api/dashboard/${userId}/surplus-history`,
                })
                if (res.success && Array.isArray(res.data)) {
                    setData(res.data)
                }
            } catch {
                // endpoint may not exist yet — render nothing
            } finally {
                setIsLoading(false)
            }
        }
        load()
    }, [userId])

    if (isLoading) {
        return (
            <div className="bg-secondary-900 rounded-xl shadow-sm p-6 space-y-4">
                <div className="h-3 w-40 bg-secondary-700 rounded animate-pulse" />
                <div className="h-[200px] bg-secondary-800 rounded animate-pulse" />
            </div>
        )
    }

    if (data.length === 0) return null

    const chartData = data.map(p => ({
        label: monthAbbr(p.month),
        surplus: p.surplus,
    }))

    const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
        if (!active || !payload?.length) return null
        const val = payload[0].value
        return (
            <div className="bg-secondary-900 border border-secondary-700 rounded-xl shadow-lg p-3 text-xs">
                <p className="font-semibold text-white/70 mb-1">{label}</p>
                <p className={`font-medium ${val >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {val >= 0 ? '+' : ''}{formatCurrency(val)}
                </p>
            </div>
        )
    }

    return (
        <div className="bg-secondary-900 rounded-xl shadow-sm p-6">
            <div className="mb-5">
                <p className="text-xs font-semibold text-white/40 uppercase tracking-wide">Evolución del sobrante</p>
                <p className="text-xs text-white/40 mt-0.5">Ingresos − gastos por mes</p>
            </div>
            <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <ReferenceLine y={0} stroke="rgba(255,255,255,0.15)" strokeDasharray="4 4" />
                        <XAxis
                            dataKey="label"
                            tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.35)' }}
                            axisLine={false}
                            tickLine={false}
                            dy={6}
                        />
                        <YAxis
                            tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.35)' }}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(v) => `$${(v / 1_000_000).toFixed(1)}M`}
                            width={48}
                        />
                        <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }} />
                        <Line
                            type="monotone"
                            dataKey="surplus"
                            stroke="#4ade80"
                            strokeWidth={2.5}
                            dot={(props) => {
                                const { cx, cy, payload } = props as { cx: number; cy: number; payload: { surplus: number } }
                                const color = payload.surplus >= 0 ? '#4ade80' : '#f87171'
                                return <circle key={`dot-${cx}`} cx={cx} cy={cy} r={4} fill={color} stroke="none" />
                            }}
                            activeDot={{ r: 6, strokeWidth: 2, stroke: '#1e293b' }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}

export default SurplusEvolutionChart
