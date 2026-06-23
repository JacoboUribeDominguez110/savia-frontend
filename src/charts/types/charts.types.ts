export interface ChartItem {
    id: string
    label: string
    icon: React.ElementType
    available: boolean
}

export interface ChartGroup {
    id: string
    label: string
    items: ChartItem[]
}