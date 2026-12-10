import type { ChartItem } from '../../types/charts.types'

interface SidebarChartProps {
    item: ChartItem
    isSelected: boolean
    onSelect: (id: string) => void
}

const SidebarChart = ({ item, isSelected, onSelect }: SidebarChartProps) => {
    const Icon = item.icon

    return (
        <button
            onClick={() => item.available && onSelect(item.id)}
            disabled={!item.available}
            className={`w-full flex items-center space-x-2.5 px-5 py-2 text-sm transition-colors text-left
                ${isSelected
                    ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-medium border-r-2 border-primary-500'
                    : item.available
                        ? 'text-secondary-600 dark:text-secondary-400 hover:bg-secondary-50 dark:hover:bg-secondary-700/50 hover:text-secondary-900 dark:hover:text-white'
                        : 'text-secondary-300 dark:text-secondary-600 cursor-not-allowed'
                }`}
        >
            <Icon size={14} className="shrink-0" />
            <span className="leading-tight">{item.label}</span>
            {!item.available && (
                <span className="ml-auto text-[10px] font-medium bg-secondary-100 dark:bg-secondary-700 text-secondary-400 dark:text-secondary-500 px-1.5 py-0.5 rounded-full">
                    Pronto
                </span>
            )}
        </button>
    )
}

export default SidebarChart
