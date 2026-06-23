import type { JSX } from 'react'
import { Skeleton } from 'primereact/skeleton'

const PocketsSummaryLoader: React.FC = (): JSX.Element => {
    return (
        <div className="divide-y divide-secondary-100">
            {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3.5">
                    <Skeleton shape="circle" width="2rem" height="1rem" />
                    <Skeleton shape="rectangle" width="1.5rem" height="1rem" borderRadius="0.375rem" />
                    <Skeleton width="100%" height="1rem" />
                    <Skeleton width="4rem" height="0.75rem" />
                    <Skeleton width="6rem" height="1rem" />
                </div>
            ))}
        </div>
    )
}

export default PocketsSummaryLoader
