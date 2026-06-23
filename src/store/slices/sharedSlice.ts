import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface SharedState {
  user_id: string
  transactionsTick: number
}

const initialState: SharedState = {
  user_id: '1bc12aed-a38b-468a-8fd7-a4247a087b20',
  transactionsTick: 0,
}

const sharedSlice = createSlice({
  name: 'shared',
  initialState,
  reducers: {
    setUserId: (state, action: PayloadAction<string>) => {
      state.user_id = action.payload
    },
    bumpTransactionsTick: (state) => {
      state.transactionsTick += 1
    },
  },
})

export const { setUserId, bumpTransactionsTick } = sharedSlice.actions
export default sharedSlice.reducer
