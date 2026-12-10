import { ChevronDown, ChevronRight } from 'lucide-react'

import type { ChartGroup } from '../../types/charts.types'

import SidebarChart from './SidebarChart'

interface SidebarGroupProps {
    group: ChartGroup
    isExpanded: boolean
    selectedChart: string
    onToggle: (groupId: string) => void
    onSelect: (id: string) => void
}

const SidebarGroup = ({ group, isExpanded, selectedChart, onToggle, onSelect }: SidebarGroupProps) => (
    <div>
        <button
            onClick={() => onToggle(group.id)}
            className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium text-secondary-700 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-colors"
        >
            <span>{group.label}</span>
            {isExpanded
                ? <ChevronDown size={14} className="text-secondary-400" />
                : <ChevronRight size={14} className="text-secondary-400" />
            }
        </button>

        {isExpanded && (
            <ul className="mb-1">
                {group.items.map((item, index) => (
                    <li key={`${item.id}-${index}`}>
                        <SidebarChart
                            item={item}
                            isSelected={selectedChart === item.id}
                            onSelect={onSelect}
                        />
                    </li>
                ))}
            </ul>
        )}
    </div>
)

export default SidebarGroup
