import { configureStore } from '@reduxjs/toolkit'
import recurringExpensesReducer from './slices/recurringExpensesSlice'
import expensesReducer from './slices/expensesSlice'

export const store = configureStore({
  reducer: {
    recurringExpenses: recurringExpensesReducer,
    expenses: expensesReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch