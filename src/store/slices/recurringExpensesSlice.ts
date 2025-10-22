import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import webServices from '../../utils/webservices'
import type {
  EssentialExpenseCategory,
  EssentialExpenseAllocation,
  UpdateEssentialValueExpense,
  UpdateEssentialValuesResponse,
  UpdateAllocationPercentage,
  UpdateAllocationPercentagesResponse
} from '../../types/recurring-expenses'
import type { ApiResponse } from '../../types/api'
import type { RootState } from '../index'

interface RecurringExpensesState {
  categories: EssentialExpenseCategory[]
  allocations: EssentialExpenseAllocation[]
  loading: boolean
  error: string | null
}

const initialState: RecurringExpensesState = {
  categories: [],
  allocations: [],
  loading: false,
  error: null,
}

export const fetchRecurringExpenses = createAsyncThunk<
  { categories: EssentialExpenseCategory[], allocations: EssentialExpenseAllocation[] },
  void,
  { state: RootState }
>(
  'recurringExpenses/fetchAll',
  async (_, { getState }) => {
    const state = getState()
    const userId = state.shared.user_id

    const promises = [
      webServices.GetData<ApiResponse<EssentialExpenseCategory[]>>({
        endpoint: `/api/expenses/essential/${userId}`
      }),
      webServices.GetData<ApiResponse<EssentialExpenseAllocation[]>>({
        endpoint: `/api/expenses/essential/allocations/${userId}`
      })
    ]

    const [categoriesResponse, allocationsResponse] = await Promise.all(promises)
    const categoriesData = categoriesResponse as ApiResponse<EssentialExpenseCategory[]>
    const allocationsData = allocationsResponse as ApiResponse<EssentialExpenseAllocation[]>

    return {
      categories: categoriesData.data || [],
      allocations: allocationsData.data || []
    }
  }
)

export const updateEssentialValues = createAsyncThunk<
  EssentialExpenseCategory[],
  UpdateEssentialValueExpense[],
  { state: RootState }
>(
  'recurringExpenses/updateValues',
  async (expenses, { getState }) => {
    const state = getState()
    const userId = state.shared.user_id

    const response = await webServices.SetData<UpdateEssentialValuesResponse>({
      endpoint: '/api/expenses/essential/values',
      method: 'PATCH',
      data: {
        userId,
        expenses
      }
    })

    return response.data
  }
)

export const updateAllocationPercentages = createAsyncThunk<
  UpdateAllocationPercentagesResponse['data'],
  UpdateAllocationPercentage[],
  { state: RootState }
>(
  'recurringExpenses/updatePercentages',
  async (allocations, { getState }) => {
    const state = getState()
    const userId = state.shared.user_id

    const response = await webServices.SetData<UpdateAllocationPercentagesResponse>({
      endpoint: '/api/expenses/essential/allocations/percentages',
      method: 'PATCH',
      data: {
        userId,
        allocations
      }
    })

    return response.data
  }
)

const recurringExpensesSlice = createSlice({
  name: 'recurringExpenses',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRecurringExpenses.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchRecurringExpenses.fulfilled, (state, action) => {
        state.loading = false
        state.categories = action.payload.categories
        state.allocations = action.payload.allocations
      })
      .addCase(fetchRecurringExpenses.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch recurring expenses'
      })
      .addCase(updateEssentialValues.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateEssentialValues.fulfilled, (state, action) => {
        state.loading = false
        const updatedMap = new Map(action.payload.map(cat => [cat.id, cat]))
        state.categories = state.categories.map(cat =>
          updatedMap.get(cat.id) || cat
        )
      })
      .addCase(updateEssentialValues.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to update essential values'
      })
      .addCase(updateAllocationPercentages.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateAllocationPercentages.fulfilled, (state, action) => {
        state.loading = false
        const updatedMap = new Map(action.payload.map(alloc => [alloc.id, parseFloat(alloc.percentage)]))

        state.allocations = state.allocations.map(person => ({
          ...person,
          categories: person.categories.map(category => {
            const newPercentage = updatedMap.get(category.allocation_id)
            if (newPercentage !== undefined) {
              return {
                ...category,
                percentage: newPercentage,
                allocated_amount: (category.total_amount * newPercentage) / 100
              }
            }
            return category
          })
        }))
      })
      .addCase(updateAllocationPercentages.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to update allocation percentages'
      })
  },
})

export default recurringExpensesSlice.reducer