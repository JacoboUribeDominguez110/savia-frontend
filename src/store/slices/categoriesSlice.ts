import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'

import webServices from '../../utils/webservices'

import type { RootState } from '../index'
import type { ApiResponse } from '../../types/api'

import { EXPENSE_TYPES, type Category } from '../../types/categories'
import type { ScheduledExpense } from '../../types/expenses'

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
        endpoint: `/api/categories/user/${userId}`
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
    updateScheduledExpenseCategory: (state, action: PayloadAction<ScheduledExpense>) => {
      const selectedExpense = action.payload;
      state.categories = state.categories.map(category => {
        const oldExpenses = category.expenses;
        const expenses = oldExpenses.map(currentExpense => {
          if (currentExpense.type !== EXPENSE_TYPES.SCHEDULED) return currentExpense;
          if (currentExpense.id !== selectedExpense.id) return currentExpense;
          return {
            ...currentExpense,
            total: Number(selectedExpense.amount)
          }
        })
        return {
          ...category,
          expenses: expenses
        }
      })
    },
    addScheduledExpenseCategory: (state, action: PayloadAction<ScheduledExpense>) => {
      const selectedExpense = action.payload;
      state.categories = state.categories.map(category => {
        if (category.id !== Number(selectedExpense.category_id)) return category;
        const oldExpenses = category.expenses;
        const expenses = [...oldExpenses, {
          id: selectedExpense.id,
          name: selectedExpense.name,
          type: 'scheduled',
          total: Number(selectedExpense.amount),
        }]
        return { ...category, expenses }
      })
    },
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

export const { updateScheduledExpenseCategory, addScheduledExpenseCategory, clearCategoriesError } = categoriesSlice.actions
export default categoriesSlice.reducer
