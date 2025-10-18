import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import webServices from '../../utils/webservices'
import type { Salary } from '../../types/salary'
import type { ApiResponse } from '../../types/api'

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

const HARDCODED_USER_ID = '1bc12aed-a38b-468a-8fd7-a4247a087b20'

export const fetchSalary = createAsyncThunk<Salary>(
  'salary/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const response = await webServices.GetData<ApiResponse<Salary>>({
        endpoint: `/api/salaries/${HARDCODED_USER_ID}`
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
