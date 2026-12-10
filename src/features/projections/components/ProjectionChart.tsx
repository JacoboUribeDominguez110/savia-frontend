import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'

import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import { fmtShort } from '../utils'
import type { ProjectionPoint } from '../types'

// ─── Tooltip ──────────────────────────────────────────────────────────────────

interface TooltipEntry { dataKey: string; color: string; name: string; value: number }

const ChartTip = ({ active, payload, label }: {
  active?: boolean; payload?: TooltipEntry[]; label?: string
}) => {
  const { formatCurrency } = useUserPreferences()
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 rounded-lg shadow-lg px-3 py-2.5 text-xs">
      <p className="font-semibold text-secondary-700 dark:text-secondary-200 mb-1.5">{label}</p>
      {payload.map((e) => (
        <p key={e.dataKey} style={{ color: e.color }} className="leading-5">
          {e.name}: {formatCurrency(e.value)}
        </p>
      ))}
    </div>
  )
}

// ─── ProjectionChart ──────────────────────────────────────────────────────────

interface ProjectionChartProps {
  data: ProjectionPoint[]
  baseFree: number
  simFree: number
  isModified: boolean
  at6Months: number
  at12Months: number
}

const ProjectionChart = ({ data, baseFree, simFree, isModified, at6Months, at12Months }: ProjectionChartProps) => {
  const { formatCurrency } = useUserPreferences()
  const sim6  = at6Months  + (simFree - baseFree) * 6
  const sim12 = at12Months + (simFree - baseFree) * 12

  return (
  <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-6 flex flex-col gap-4">
    <div>
      <h2 className="text-base font-semibold text-secondary-900 dark:text-white">
        ¿Cuánto dinero libre tendré en los próximos meses?
      </h2>
      <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">Ahorro acumulado proyectado a 12 meses</p>
    </div>

    <div className="flex items-center gap-4 text-xs text-secondary-500 dark:text-secondary-400">
      <span className="flex items-center gap-1.5">
        <svg width="18" height="2" className="shrink-0">
          <line x1="0" y1="1" x2="18" y2="1" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5,3" />
        </svg>
        Situación actual
      </span>
      {isModified && (
        <span className="flex items-center gap-1.5">
          <svg width="18" height="2" className="shrink-0">
            <line x1="0" y1="1" x2="18" y2="1" stroke="#d946ef" strokeWidth="2.5" />
          </svg>
          Escenario simulado
        </span>
      )}
    </div>

    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 10, fill: '#94a3b8' }}
          tickLine={false}
          axisLine={{ stroke: '#e2e8f0' }}
          interval="preserveStartEnd"
        />
        <YAxis
          tickFormatter={fmtShort}
          tick={{ fontSize: 10, fill: '#94a3b8' }}
          tickLine={false}
          axisLine={false}
          width={50}
        />
        <Tooltip content={<ChartTip />} />
        <Line
          type="monotone"
          dataKey="base"
          name="Situación actual"
          stroke="#94a3b8"
          strokeWidth={2}
          strokeDasharray="5 4"
          dot={false}
          connectNulls
        />
        {isModified && (
          <Line
            type="monotone"
            dataKey="simulated"
            name="Escenario simulado"
            stroke="#d946ef"
            strokeWidth={2.5}
            dot={false}
            connectNulls
          />
        )}
      </LineChart>
    </ResponsiveContainer>

    <div className="grid grid-cols-2 gap-3 border-t border-secondary-100 dark:border-secondary-700 pt-3">
      <div className="bg-secondary-50 dark:bg-secondary-700 rounded-lg p-3 text-center">
        <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-0.5">Acumulado en 6 meses</p>
        <p className="text-sm font-bold text-secondary-800 dark:text-white">
          {formatCurrency(at6Months)}
        </p>
        {isModified && simFree > baseFree && (
          <p className="text-xs text-accent-600 mt-0.5">
            {formatCurrency(Math.max(0, sim6))} simulado
          </p>
        )}
      </div>
      <div className="bg-secondary-50 dark:bg-secondary-700 rounded-lg p-3 text-center">
        <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-0.5">Acumulado en 12 meses</p>
        <p className="text-sm font-bold text-secondary-800 dark:text-white">
          {formatCurrency(at12Months)}
        </p>
        {isModified && simFree > baseFree && (
          <p className="text-xs text-accent-600 mt-0.5">
            {formatCurrency(Math.max(0, sim12))} simulado
          </p>
        )}
      </div>
    </div>
  </div>
  )
}

export default ProjectionChart
