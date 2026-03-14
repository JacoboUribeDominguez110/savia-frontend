import { useEffect, useState } from 'react'

import { BarChart2 } from 'lucide-react'

import { useSelector } from 'react-redux';
import type { RootState } from '../../store';

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import Sidebar from './Sidebar';

import { getCategoryChart } from '../../services/charts.services';

import type { CustomPieChart } from '../../types/charts.types';

const EXPENSE_BY_CATEGORY = [
  { name: 'Alimentación', value: 450000, color: '#22c55e' },
  { name: 'Transporte', value: 180000, color: '#d946ef' },
  { name: 'Entretenimiento', value: 120000, color: '#3b82f6' },
  { name: 'Salud', value: 90000, color: '#f59e0b' },
  { name: 'Servicios', value: 320000, color: '#64748b' },
  { name: 'Arriendo', value: 850000, color: '#ef4444' },
  { name: 'Otros', value: 85000, color: '#8b5cf6' },
]

const formatCOP = (value: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value)

const ExpensesByCategoryChart = () => {

  const userId = useSelector((state: RootState) => state.shared.user_id)

  const [categoryChart, setCategoryChart] = useState<CustomPieChart[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const total = EXPENSE_BY_CATEGORY.reduce((sum, item) => sum + item.value, 0)

  useEffect(() => {
    const fetchCategoryGraph = async () => {
      try {
        setIsLoading(true)

        const response = await getCategoryChart(userId)
        console.log(response.data);
        setCategoryChart(response.data)
      } catch (err) {
        console.log(err);
        setCategoryChart([])
      } finally {
        setIsLoading(false);
      }
    }

    fetchCategoryGraph();
  }, [])

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-secondary-900">Distribución por categoría</h2>
        <p className="text-sm text-secondary-500 mt-1">
          Total: <span className="font-medium text-secondary-700">{formatCOP(total)}</span>
        </p>
      </div>

      <div className="flex flex-col lg:flex-row items-start gap-8 flex-1">
        <div className="w-full lg:w-1/2 h-80">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={EXPENSE_BY_CATEGORY}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={120}
                paddingAngle={3}
                dataKey="value"
                isAnimationActive={false}
              >
                {EXPENSE_BY_CATEGORY.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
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
                  <span className="text-sm text-secondary-700">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="w-full lg:w-1/2">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-secondary-100">
                <th className="text-left py-2 font-medium text-secondary-500">Categoría</th>
                <th className="text-right py-2 font-medium text-secondary-500">Monto</th>
                <th className="text-right py-2 font-medium text-secondary-500">%</th>
              </tr>
            </thead>
            <tbody>
              {EXPENSE_BY_CATEGORY.map((item) => (
                <tr key={item.name} className="border-b border-secondary-50 hover:bg-secondary-50 transition-colors">
                  <td className="py-2.5 flex items-center space-x-2">
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-secondary-700">{item.name}</span>
                  </td>
                  <td className="py-2.5 text-right font-medium text-secondary-800">
                    {formatCOP(item.value)}
                  </td>
                  <td className="py-2.5 text-right text-secondary-500">
                    {((item.value / total) * 100).toFixed(1)}%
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

const ComingSoonChart = ({ label }: { label: string }) => (
  <div className="flex flex-col items-center justify-center h-full text-center py-24">
    <div className="bg-secondary-100 p-4 rounded-2xl mb-4">
      <BarChart2 size={40} className="text-secondary-400" />
    </div>
    <h3 className="text-lg font-medium text-secondary-700 mb-1">{label}</h3>
    <p className="text-sm text-secondary-400">Esta gráfica estará disponible próximamente</p>
  </div>
)

const CHART_RENDERERS: Record<string, React.ReactNode> = {
  'expenses-by-category': <ExpensesByCategoryChart />,
  'category-usage': <ExpensesByCategoryChart />,
  'expenses-monthly': <ComingSoonChart label="Comparativa mensual" />,
  'income-trend': <ComingSoonChart label="Evolución mensual de ingresos" />,
}

const Charts = () => {
  const [selectedChart, setSelectedChart] = useState('category-usage')

  return (
    <div className="flex gap-6 items-start">
      <Sidebar selectedChart={selectedChart} onSelect={setSelectedChart} />

      <div className="flex-1 bg-white rounded-xl border border-secondary-200 shadow-sm p-6 min-h-[480px]">
        {CHART_RENDERERS[selectedChart]}
      </div>
    </div>
  )
}

export default Charts
