import { configureStore } from '@reduxjs/toolkit'
import expensesReducer from './slices/expensesSlice'
import salaryReducer from './slices/salarySlice'
import sharedReducer from './slices/sharedSlice'
import projectionsReducer from '../features/projections/store/projectionsSlice'
import authReducer from '../features/auth/store/auth.slice'

export const store = configureStore({
  reducer: {
    expenses: expensesReducer,
    salary: salaryReducer,
    shared: sharedReducer,
    projections: projectionsReducer,
    auth: authReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch