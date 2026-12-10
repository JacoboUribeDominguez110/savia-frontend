import type { JSX } from 'react'
import { Skeleton } from 'primereact/skeleton'

const FinancialSummaryLoader: React.FC = (): JSX.Element => {
    return (
        <div className="grid grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <Skeleton width="6rem" height="0.75rem" />
                        <Skeleton shape="circle" size="2.5rem" />
                    </div>
                    <Skeleton width="8rem" height="2rem" />
                </div>
            ))}
        </div>
    )
}

export default FinancialSummaryLoader
