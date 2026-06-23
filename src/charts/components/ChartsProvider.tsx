import { useState } from 'react'

import Sidebar from './sidebar/Sidebar'
import ExpensesByCategoryChart from './charts/ExpensesByCategoryChart'
import ScheduledExpensesChart from './charts/ScheduledExpensesChart'

const CHART_RENDERERS: Record<string, (chartId: string) => React.ReactNode> = {
    'category-usage': (chartId) => <ExpensesByCategoryChart chartId={chartId} />,
    'scheduled-expenses': (chartId) => <ScheduledExpensesChart chartId={chartId} />,
}

const ChartsProvider = () => {
    const [selectedChart, setSelectedChart] = useState('category-usage')

    return (
        <div className="flex gap-6 items-start">
            <Sidebar selectedChart={selectedChart} onSelect={setSelectedChart} />

            <div className="flex-1 bg-white rounded-xl border border-secondary-200 shadow-sm p-6 h-[480px]">
                {CHART_RENDERERS[selectedChart]?.(selectedChart)}
            </div>
        </div>
    )
}

export default ChartsProvider
