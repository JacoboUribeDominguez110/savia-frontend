import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { AuthUser } from '../types/auth.types'

interface AuthState {
    user: AuthUser | null
    token: string | null
}

const initialState: AuthState = {
    user: null,
    token: null,
}

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setCredentials: (state, action: PayloadAction<{ user: AuthUser; token: string }>) => {
            state.user = action.payload.user
            state.token = action.payload.token
        },
        clearCredentials: (state) => {
            state.user = null
            state.token = null
        },
        setBalanceAdjustment: (state, action: PayloadAction<number>) => {
            if (state.user) state.user.balance_adjustment = action.payload
        },
    },
})

export const { setCredentials, clearCredentials, setBalanceAdjustment } = authSlice.actions
export default authSlice.reducer
