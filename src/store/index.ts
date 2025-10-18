import { configureStore } from '@reduxjs/toolkit'
import recurringExpensesReducer from './slices/recurringExpensesSlice'
import expensesReducer from './slices/expensesSlice'
import salaryReducer from './slices/salarySlice'

export const store = configureStore({
  reducer: {
    recurringExpenses: recurringExpensesReducer,
    expenses: expensesReducer,
    salary: salaryReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch