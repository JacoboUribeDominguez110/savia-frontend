import { useState } from 'react'

import Sidebar from './sidebar/Sidebar'
import ExpensesByCategoryChart from './charts/ExpensesByCategoryChart'

const CHART_RENDERERS: Record<string, React.ReactNode> = {
    'expenses-by-category': <ExpensesByCategoryChart />,
    'category-usage': <ExpensesByCategoryChart />,
}

const ChartsProvider = () => {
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

export default ChartsProvider
