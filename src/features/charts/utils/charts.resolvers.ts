import { getCategoryChart, getScheduledExpensesChart } from '../../../services/charts.services'

export interface ChartResolverResult {
    data: unknown[]
    details: Record<string, unknown>
}

export type ChartResolver = (userId: string) => Promise<ChartResolverResult>

export const categoryChartResolver: ChartResolver = async (userId) => {
    const response = await getCategoryChart(userId)
    return {
        data: response.data.categories,
        details: { total: response.data.total_income },
    }
}

export const scheduledExpensesResolver: ChartResolver = async (userId) => {
    const response = await getScheduledExpensesChart(userId)
    return {
        data: response.data.expenses,
        details: { total: response.data.total },
    }
}
