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
