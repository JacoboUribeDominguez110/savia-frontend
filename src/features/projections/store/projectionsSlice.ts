import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

import { getProjections } from '../api/projections.api'
import { adaptProjections } from '../api/projections.adapter'
import type { ProjectionsData } from '../types'
import type { RootState } from '../../../store'

interface ProjectionsState {
  data: ProjectionsData | null
  loading: boolean
  error: string | null
}

const initialState: ProjectionsState = {
  data: null,
  loading: false,
  error: null,
}

export const fetchProjections = createAsyncThunk<
  ProjectionsData,
  void,
  { state: RootState }
>(
  'projections/fetch',
  async (_, { rejectWithValue, getState }) => {
    try {
      const userId = getState().shared.user_id
      const res = await getProjections(userId)
      return adaptProjections(res.data)
    } catch (error) {
      if (error instanceof Error) return rejectWithValue(error.message)
      return rejectWithValue('An unexpected error occurred')
    }
  },
)

const projectionsSlice = createSlice({
  name: 'projections',
  initialState,
  reducers: {
    clearProjectionsError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjections.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchProjections.fulfilled, (state, action) => {
        state.loading = false
        state.data = action.payload
      })
      .addCase(fetchProjections.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string ?? 'Failed to fetch projections'
      })
  },
})

export const { clearProjectionsError } = projectionsSlice.actions
export default projectionsSlice.reducer
