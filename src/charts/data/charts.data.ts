import { PieChart as PieChartIcon, BarChart2 } from 'lucide-react'

import type { ChartGroup } from '../types/charts.types'

export const CHART_GROUPS: ChartGroup[] = [
    {
        id: 'categories',
        label: 'Categorías',
        items: [
            { id: 'category-usage', label: 'Porcentage por categoría', icon: PieChartIcon, available: true },
            { id: 'category-1', label: 'Porcentage por gasto (Vivienda)', icon: BarChart2, available: false },
            { id: 'category-1', label: 'Porcentage por gasto (Ahorro e inversión)', icon: BarChart2, available: false },
            { id: 'category-1', label: 'Porcentage por gasto (Deudas)', icon: BarChart2, available: false },
            { id: 'category-1', label: 'Porcentage por gasto (Discresionales)', icon: BarChart2, available: false },
        ]
    },
    {
        id: 'expenses',
        label: 'Gastos',
        items: [
            { id: 'expenses-by-category', label: 'Gastos programados', icon: PieChartIcon, available: true },
            { id: 'expenses-monthly', label: 'Gastos variables', icon: BarChart2, available: false },
        ],
    },
]