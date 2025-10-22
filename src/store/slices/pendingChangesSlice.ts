import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface AllocationChange {
  allocationId: number
  personId: number
  categoryId: number
  percentage: number
}

interface PendingChangesState {
  categoryChanges: Record<number, string>
  originalCategoryValues: Record<number, string>
  allocationChanges: Record<number, AllocationChange>
  originalAllocationPercentages: Record<number, number>
}

const initialState: PendingChangesState = {
  categoryChanges: {},
  originalCategoryValues: {},
  allocationChanges: {},
  originalAllocationPercentages: {},
}

const pendingChangesSlice = createSlice({
  name: 'pendingChanges',
  initialState,
  reducers: {
    initializeCategoryValues: (state, action: PayloadAction<Record<number, string>>) => {
      state.originalCategoryValues = action.payload
      state.categoryChanges = {}
    },

    initializeAllocationPercentages: (state, action: PayloadAction<Record<number, number>>) => {
      state.originalAllocationPercentages = action.payload
      state.allocationChanges = {}
    },

    updateCategoryValue: (state, action: PayloadAction<{ id: number; value: string }>) => {
      const { id, value } = action.payload
      const originalValue = state.originalCategoryValues[id]

      if (value !== originalValue) {
        state.categoryChanges[id] = value
      } else {
        delete state.categoryChanges[id]
      }
    },

    updateAllocationPercentage: (state, action: PayloadAction<AllocationChange>) => {
      const { allocationId, personId, categoryId, percentage } = action.payload
      const originalPercentage = state.originalAllocationPercentages[allocationId]

      if (percentage !== originalPercentage) {
        state.allocationChanges[allocationId] = { allocationId, personId, categoryId, percentage }
      } else {
        delete state.allocationChanges[allocationId]
      }
    },

    commitCategoryChanges: (state) => {
      Object.entries(state.categoryChanges).forEach(([id, value]) => {
        state.originalCategoryValues[Number(id)] = value
      })
      state.categoryChanges = {}
    },

    commitAllocationChanges: (state) => {
      Object.entries(state.allocationChanges).forEach(([id, change]) => {
        state.originalAllocationPercentages[Number(id)] = change.percentage
      })
      state.allocationChanges = {}
    },

    discardAllChanges: (state) => {
      state.categoryChanges = {}
      state.allocationChanges = {}
    },
  },
})

export const {
  initializeCategoryValues,
  initializeAllocationPercentages,
  updateCategoryValue,
  updateAllocationPercentage,
  commitCategoryChanges,
  commitAllocationChanges,
  discardAllChanges,
} = pendingChangesSlice.actions

export default pendingChangesSlice.reducer
