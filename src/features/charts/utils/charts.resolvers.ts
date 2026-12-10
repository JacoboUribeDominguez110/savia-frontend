import {
    getCategoryChart,
    getScheduledExpensesChart,
    getMonthlyTrendChart,
    getDailyHeatmapChart,
    getMonthlyExpensesChart,
    getGoalsProgressChart,
} from '../../../services/charts.services'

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

export const monthlyTrendResolver: ChartResolver = async (userId) => {
    const response = await getMonthlyTrendChart(userId)
    return {
        data: response.data.months,
        details: {},
    }
}

export const dailyHeatmapResolver: ChartResolver = async (userId) => {
    const response = await getDailyHeatmapChart(userId)
    return {
        data: response.data.days,
        details: { total: response.data.total, max_amount: response.data.max_amount },
    }
}

export const monthlyExpensesResolver: ChartResolver = async (userId) => {
    const response = await getMonthlyExpensesChart(userId)
    return {
        data: response.data.categories,
        details: {
            total: response.data.total,
            previous_total: response.data.previous_total,
            top_category: response.data.top_category,
        },
    }
}

export const goalsProgressResolver: ChartResolver = async (userId) => {
    const response = await getGoalsProgressChart(userId)
    return {
        data: response.data.goals,
        details: {},
    }
}
