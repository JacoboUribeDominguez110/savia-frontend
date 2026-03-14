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
