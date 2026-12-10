import { useState } from 'react'

import Sidebar from './sidebar/Sidebar'
import ExpensesByCategoryChart from './charts/ExpensesByCategoryChart'
import ScheduledExpensesChart from './charts/ScheduledExpensesChart'
import MonthlyTrendChart from './charts/MonthlyTrendChart'
import DailyHeatmapChart from './charts/DailyHeatmapChart'
import MonthlyComparisonChart from './charts/MonthlyComparisonChart'
import TopCategoriesChart from './charts/TopCategoriesChart'
import GoalsProgressChart from './charts/GoalsProgressChart'

const CHART_RENDERERS: Record<string, (chartId: string) => React.ReactNode> = {
    'category-usage': (chartId) => <ExpensesByCategoryChart chartId={chartId} />,
    'scheduled-expenses': (chartId) => <ScheduledExpensesChart chartId={chartId} />,
    'monthly-trend': (chartId) => <MonthlyTrendChart chartId={chartId} />,
    'daily-heatmap': (chartId) => <DailyHeatmapChart chartId={chartId} />,
    'monthly-comparison': (chartId) => <MonthlyComparisonChart chartId={chartId} />,
    'top-categories': (chartId) => <TopCategoriesChart chartId={chartId} />,
    'goals-progress': (chartId) => <GoalsProgressChart chartId={chartId} />,
}

const ChartsProvider = () => {
    const [selectedChart, setSelectedChart] = useState('category-usage')

    return (
        <div className="flex gap-6 items-start">
            <Sidebar selectedChart={selectedChart} onSelect={setSelectedChart} />

            <div className="flex-1 bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-6 h-[480px]">
                {CHART_RENDERERS[selectedChart]?.(selectedChart)}
            </div>
        </div>
    )
}

export default ChartsProvider
