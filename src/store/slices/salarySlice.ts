import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import webServices from '../../utils/webservices'
import type { Salary } from '../../types/salary'
import type { ApiResponse } from '../../types/api'
import type { RootState } from '../index'

interface SalaryState {
  salary: Salary | null
  loading: boolean
  error: string | null
}

const initialState: SalaryState = {
  salary: null,
  loading: false,
  error: null,
}

export const fetchSalary = createAsyncThunk<Salary, void, { state: RootState }>(
  'salary/fetch',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState()
      const userId = state.shared.user_id

      const response = await webServices.GetData<ApiResponse<Salary>>({
        endpoint: `/api/users/${userId}/salary`
      })

      if (!response.success) {
        return rejectWithValue(response.message || 'Failed to fetch salary')
      }

      return response.data
    } catch (error) {
      if (error instanceof Error) {
        return rejectWithValue(error.message)
      }
      return rejectWithValue('An unexpected error occurred')
    }
  }
)

const salarySlice = createSlice({
  name: 'salary',
  initialState,
  reducers: {
    clearSalaryError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSalary.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchSalary.fulfilled, (state, action) => {
        state.loading = false
        state.salary = action.payload
      })
      .addCase(fetchSalary.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string || 'Failed to fetch salary'
      })
  },
})

export const { clearSalaryError } = salarySlice.actions
export default salarySlice.reducer
