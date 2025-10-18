import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface SharedState {
  user_id: string
}

const initialState: SharedState = {
  user_id: '1bc12aed-a38b-468a-8fd7-a4247a087b20',
}

const sharedSlice = createSlice({
  name: 'shared',
  initialState,
  reducers: {
    setUserId: (state, action: PayloadAction<string>) => {
      state.user_id = action.payload
    },
  },
})

export const { setUserId } = sharedSlice.actions
export default sharedSlice.reducer
