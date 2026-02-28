import type { JSX } from "react"

import { Skeleton } from "primereact/skeleton"

const CategoriesEmptyState: React.FC = (): JSX.Element => {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-secondary-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <Skeleton shape="circle" size="1.75rem" />
              <Skeleton width="15rem" height="1.5rem" />
            </div>
            <Skeleton width="25rem" height="1rem" />
          </div>
          <Skeleton width="10rem" height="2.5rem" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="col-span-2 bg-primary-50 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <Skeleton shape="circle" size="2.5rem" className="bg-primary-100" />
              <div className="flex-1">
                <Skeleton width="8rem" height="0.875rem" className="mb-2" />
                <Skeleton width="10rem" height="1.5rem" />
              </div>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <Skeleton shape="circle" size="2.5rem" className="bg-blue-100" />
              <div className="flex-1">
                <Skeleton width="6rem" height="0.875rem" className="mb-2" />
                <Skeleton width="8rem" height="1.5rem" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-lg border-l-4 border-secondary-300 shadow-sm">
            <div className="bg-secondary-50 p-4 rounded-t-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Skeleton shape="circle" size="3rem" />
                  <div>
                    <Skeleton width="8rem" height="1.125rem" className="mb-2" />
                    <Skeleton width="10rem" height="0.875rem" />
                  </div>
                </div>
                <div className="text-right">
                  <Skeleton width="8rem" height="2rem" className="mb-1" />
                  <Skeleton width="6rem" height="0.875rem" />
                </div>
              </div>
            </div>
            <div className="p-4">
              <Skeleton width="100%" height="2.5rem" className="mb-4" />
              <Skeleton width="100%" height="2.5rem" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default CategoriesEmptyState