export interface CustomPieChartValue {
  name: string
  color: string
  amount: number
  percentage: number
}

export interface CategoryPieChartValue extends CustomPieChartValue {
  category_id: BigInteger
}

export interface CustomPieChart {
  data: CustomPieChartValue[],
  total: number,
}

export interface CategoryChartResponse {
  categories: CategoryPieChartValue[],
  total_income: number,
}

export interface ScheduledExpenseItem {
  id: number
  name: string
  amount: number
  due_day: number
  category_id: number
  category_name: string
  category_color: string
}

export interface ScheduledExpensesChartResponse {
  total: number
  expenses: ScheduledExpenseItem[]
}

export interface MonthlyTrendItem {
  month_start: string
  month: number
  year: number
  income: number
  expenses: number
}

export interface MonthlyTrendResponse {
  months: MonthlyTrendItem[]
}

export interface DailyHeatmapItem {
  day: number
  amount: number
}

export interface DailyHeatmapResponse {
  days: DailyHeatmapItem[]
  total: number
  max_amount: number
}

export interface MonthlyExpenseCategory {
  name: string
  amount: number
  color: string | null
}

export interface MonthlyExpensesResponse {
  total: number
  previous_total: number
  top_category: string | null
  categories: MonthlyExpenseCategory[]
}

export interface GoalProgressItem {
  id: string
  title: string
  current_amount: number
  target_amount: number
  percentage: number
  term: string
  monthly_savings: number | null
}

export interface GoalsProgressResponse {
  goals: GoalProgressItem[]
}
