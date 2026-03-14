import { useState } from 'react'

import { ChevronDown, ChevronRight, PieChart as PieChartIcon, BarChart2 } from 'lucide-react'

interface ChartItem {
  id: string
  label: string
  icon: React.ElementType
  available: boolean
}

interface ChartGroup {
  id: string
  label: string
  items: ChartItem[]
}

const CHART_GROUPS: ChartGroup[] = [
  {
    id: 'categories',
    label: 'Categorías',
    items: [
      { id: 'category-usage', label: 'Porcentage por categoría', icon: PieChartIcon, available: false },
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
    <aside className="w-56 shrink-0 bg-white rounded-xl border border-secondary-200 shadow-sm overflow-hidden self-start">
      <div className="px-4 py-3 border-b border-secondary-100">
        <p className="text-xs font-semibold text-secondary-400 uppercase tracking-wider">Categorías</p>
      </div>

      <nav className="py-2">
        {CHART_GROUPS.map((group) => {
          const isExpanded = expandedGroups.has(group.id)

          return (
            <div key={group.id}>
              <button
                onClick={() => toggleGroup(group.id)}
                className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-medium text-secondary-700 hover:bg-secondary-50 transition-colors"
              >
                <span>{group.label}</span>
                {isExpanded
                  ? <ChevronDown size={14} className="text-secondary-400" />
                  : <ChevronRight size={14} className="text-secondary-400" />
                }
              </button>

              {isExpanded && (
                <ul className="mb-1">
                  {group.items.map((item) => {
                    const Icon = item.icon
                    const isSelected = selectedChart === item.id

                    return (
                      <li key={item.id}>
                        <button
                          onClick={() => item.available && onSelect(item.id)}
                          disabled={!item.available}
                          className={`w-full flex items-center space-x-2.5 px-5 py-2 text-sm transition-colors text-left
                            ${isSelected
                              ? 'bg-primary-50 text-primary-700 font-medium border-r-2 border-primary-500'
                              : item.available
                                ? 'text-secondary-600 hover:bg-secondary-50 hover:text-secondary-900'
                                : 'text-secondary-300 cursor-not-allowed'
                            }`}
                        >
                          <Icon size={14} className="shrink-0" />
                          <span className="leading-tight">{item.label}</span>
                          {!item.available && (
                            <span className="ml-auto text-[10px] font-medium bg-secondary-100 text-secondary-400 px-1.5 py-0.5 rounded-full">
                              Pronto
                            </span>
                          )}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )
        })}
      </nav>
    </aside>
  )
}

export default Sidebar;