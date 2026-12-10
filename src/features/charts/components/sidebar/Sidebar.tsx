import { useState } from 'react'

import { CHART_GROUPS } from '../../data/charts.data'

import SidebarGroup from './SidebarGroup'

interface SidebarProps {
    selectedChart: string
    onSelect: (id: string) => void
}

const Sidebar = ({ selectedChart, onSelect }: SidebarProps) => {
    const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
        new Set(CHART_GROUPS.map((g) => g.id))
    )

    const toggleGroup = (groupId: string) => {
        setExpandedGroups((prev) => {
            const next = new Set(prev)
            next.has(groupId) ? next.delete(groupId) : next.add(groupId)
            return next
        })
    }

    return (
        <aside className="w-56 shrink-0 bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm overflow-hidden self-start">
            <div className="px-4 py-3 border-b border-secondary-100 dark:border-secondary-700">
                <p className="text-xs font-semibold text-secondary-400 dark:text-secondary-500 uppercase tracking-wider">Categorías</p>
            </div>

            <nav className="py-2">
                {CHART_GROUPS.map((group) => (
                    <SidebarGroup
                        key={group.id}
                        group={group}
                        isExpanded={expandedGroups.has(group.id)}
                        selectedChart={selectedChart}
                        onToggle={toggleGroup}
                        onSelect={onSelect}
                    />
                ))}
            </nav>
        </aside>
    )
}

export default Sidebar
