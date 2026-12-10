import { PieChart as PieChartIcon, BarChart2, TrendingUp, Calendar, ArrowLeftRight, Target } from 'lucide-react'

import type { ChartGroup } from '../types/charts.types'

export const CHART_GROUPS: ChartGroup[] = [
    {
        id: 'categories',
        label: 'Categorías',
        items: [
            { id: 'category-usage', label: 'Distribución por categoría', icon: PieChartIcon, available: true },
            { id: 'top-categories', label: 'Top 5 del mes', icon: BarChart2, available: true },
        ]
    },
    {
        id: 'expenses',
        label: 'Gastos',
        items: [
            { id: 'scheduled-expenses', label: 'Gastos programados', icon: BarChart2, available: true },
            { id: 'daily-heatmap', label: 'Heatmap diario', icon: Calendar, available: true },
            { id: 'monthly-comparison', label: 'Mes actual vs anterior', icon: ArrowLeftRight, available: true },
        ],
    },
    {
        id: 'trends',
        label: 'Tendencias',
        items: [
            { id: 'monthly-trend', label: 'Ingresos vs gastos 12m', icon: TrendingUp, available: true },
        ],
    },
    {
        id: 'goals',
        label: 'Metas',
        items: [
            { id: 'goals-progress', label: 'Progreso de metas', icon: Target, available: true },
        ],
    },
]