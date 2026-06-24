import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

interface ExpensesState {
  monthlySalary: number
}

const initialState: ExpensesState = {
  monthlySalary: 0,
}

const expensesSlice = createSlice({
  name: 'expenses',
  initialState,
  reducers: {
    setMonthlySalary: (state, action: PayloadAction<number>) => {
      state.monthlySalary = action.payload
    },
  },
})

export const { setMonthlySalary } = expensesSlice.actions
export default expensesSlice.reducer
