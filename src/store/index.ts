import { configureStore } from '@reduxjs/toolkit'
import recurringExpensesReducer from './slices/recurringExpensesSlice'
import expensesReducer from './slices/expensesSlice'
import salaryReducer from './slices/salarySlice'
import sharedReducer from './slices/sharedSlice'

export const store = configureStore({
  reducer: {
    recurringExpenses: recurringExpensesReducer,
    expenses: expensesReducer,
    salary: salaryReducer,
    shared: sharedReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch