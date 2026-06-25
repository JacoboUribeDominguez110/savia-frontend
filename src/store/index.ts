import { configureStore } from '@reduxjs/toolkit'
import recurringExpensesReducer from './slices/recurringExpensesSlice'
import expensesReducer from './slices/expensesSlice'
import salaryReducer from './slices/salarySlice'
import sharedReducer from './slices/sharedSlice'
import pendingChangesReducer from './slices/pendingChangesSlice'
import projectionsReducer from '../features/projections/store/projectionsSlice'
import authReducer from '../features/auth/store/auth.slice'

export const store = configureStore({
  reducer: {
    recurringExpenses: recurringExpensesReducer,
    expenses: expensesReducer,
    salary: salaryReducer,
    shared: sharedReducer,
    pendingChanges: pendingChangesReducer,
    projections: projectionsReducer,
    auth: authReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch