import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import webServices from '../../utils/webservices'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { ScheduledExpense, VariableExpense } from '../../types/expenses'
import type { ApiResponse } from '../../types/api'
import type { RootState } from '../index'

interface ExpensesState {
  scheduledExpenses: ScheduledExpense[]
  variableExpenses: VariableExpense[]
  monthlySalary: number
  loading: boolean
  error: string | null
}

const initialState: ExpensesState = {
  scheduledExpenses: [],
  variableExpenses: [],
  monthlySalary: 0,
  loading: false,
  error: null,
}

export const fetchExpenses = createAsyncThunk<
  { scheduledExpenses: ScheduledExpense[], variableExpenses: VariableExpense[] },
  void,
  { state: RootState }
>(
  'expenses/fetchAll',
  async (_, { getState }) => {
    try {
      const state = getState()
      const userId = state.shared.user_id

      const promises = [
        webServices.GetData<ApiResponse<ScheduledExpense[]>>({
          endpoint: `/api/expenses/scheduled/${userId}`
        }),
        webServices.GetData<ApiResponse<VariableExpense[]>>({
          endpoint: `/api/expenses/variable/${userId}`
        })
      ]

      const [scheduledResponse, variableResponse] = await Promise.all(promises)
      const scheduledData = scheduledResponse as ApiResponse<ScheduledExpense[]>
      const variableData = variableResponse as ApiResponse<VariableExpense[]>

      return {
        scheduledExpenses: scheduledData.data || [],
        variableExpenses: variableData.data || []
      }
    } catch (error) {

      return {
        scheduledExpenses: [],
        variableExpenses: []
      }
    }
  }
)

const expensesSlice = createSlice({
  name: 'expenses',
  initialState,
  reducers: {
    setScheduledExpenses: (state, action: PayloadAction<ScheduledExpense[]>) => {
      state.scheduledExpenses = action.payload
    },
    setVariableExpenses: (state, action: PayloadAction<VariableExpense[]>) => {
      state.variableExpenses = action.payload
    },
    setMonthlySalary: (state, action: PayloadAction<number>) => {
      state.monthlySalary = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExpenses.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchExpenses.fulfilled, (state, action) => {
        state.loading = false
        state.scheduledExpenses = action.payload.scheduledExpenses
        state.variableExpenses = action.payload.variableExpenses
      })
      .addCase(fetchExpenses.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch expenses'
      })
  },
})

export const { setScheduledExpenses, setVariableExpenses, setMonthlySalary } = expensesSlice.actions
export default expensesSlice.reducer