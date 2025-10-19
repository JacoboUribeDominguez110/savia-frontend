import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import webServices from '../../utils/webservices'
import type { Category } from '../../types/categories'
import type { ApiResponse } from '../../types/api'
import type { RootState } from '../index'

interface CategoriesState {
  categories: Category[]
  loading: boolean
  error: string | null
}

const initialState: CategoriesState = {
  categories: [],
  loading: false,
  error: null,
}

export const fetchCategories = createAsyncThunk<Category[], void, { state: RootState }>(
  'categories/fetch',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState()
      const userId = state.shared.user_id

      const response = await webServices.GetData<ApiResponse<Category[]>>({
        endpoint: `/api/categories/${userId}`
      })

      if (!response.success) {
        return rejectWithValue(response.message || 'Failed to fetch categories')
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

const categoriesSlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {
    clearCategoriesError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false
        state.categories = action.payload
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string || 'Failed to fetch categories'
      })
  },
})

export const { clearCategoriesError } = categoriesSlice.actions
export default categoriesSlice.reducer
