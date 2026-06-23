import type { ChartResolver } from './charts.resolvers'
import { categoryChartResolver, scheduledExpensesResolver } from './charts.resolvers'

export const CHART_RESOLVER_REGISTRY: Record<string, ChartResolver> = {
    'category-usage': categoryChartResolver,
    'scheduled-expenses': scheduledExpensesResolver,
}
