import type { ChartResolver } from './charts.resolvers'
import {
    categoryChartResolver,
    scheduledExpensesResolver,
    monthlyTrendResolver,
    dailyHeatmapResolver,
    monthlyExpensesResolver,
    goalsProgressResolver,
} from './charts.resolvers'

export const CHART_RESOLVER_REGISTRY: Record<string, ChartResolver> = {
    'category-usage': categoryChartResolver,
    'scheduled-expenses': scheduledExpensesResolver,
    'monthly-trend': monthlyTrendResolver,
    'daily-heatmap': dailyHeatmapResolver,
    'monthly-comparison': monthlyExpensesResolver,
    'top-categories': monthlyExpensesResolver,
    'goals-progress': goalsProgressResolver,
}
