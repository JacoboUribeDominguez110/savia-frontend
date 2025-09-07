import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import webServices from '../../utils/webservices'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { ScheduledExpense, VariableExpense } from '../../types/expenses'
import type { ApiResponse } from '../../types/api'

interface ExpensesState {
  scheduledExpenses: ScheduledExpense[]
  variableExpenses: VariableExpense[]
  loading: boolean
  error: string | null
}

const initialState: ExpensesState = {
  scheduledExpenses: [],
  variableExpenses: [],
  loading: false,
  error: null,
}

export const fetchExpenses = createAsyncThunk<
  { scheduledExpenses: ScheduledExpense[], variableExpenses: VariableExpense[] }
>(
  'expenses/fetchAll',
  async () => {
    try {
      const promises = [
        webServices.GetData<ApiResponse<ScheduledExpense[]>>({ 
          endpoint: '/api/scheduled-expenses' 
        }),
        webServices.GetData<ApiResponse<VariableExpense[]>>({ 
          endpoint: '/api/expenses/variable' 
        })
      ]
      
      const [scheduledResponse, variableResponse] = await Promise.all(promises)
      const scheduledData = scheduledResponse as ApiResponse<ScheduledExpense[]>
      const variableData = variableResponse as ApiResponse<VariableExpense[]>
      
      return {
        scheduledExpenses: scheduledData.data || [],
        variableExpenses: variableData.data || []
      }
    } catch (error) {
      // Fallback mock data
      const fallbackScheduled: ScheduledExpense[] = [
        {
          id: 1,
          name: 'Arriendo',
          amount: '800000',
          due_day: 1,
          expense_type_id: 1,
          expense_type_name: 'Vivienda',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 2,
          name: 'Servicios Públicos',
          amount: '150000',
          due_day: 15,
          expense_type_id: 2,
          expense_type_name: 'Servicios',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 3,
          name: 'Internet',
          amount: '45000',
          due_day: 1,
          expense_type_id: 2,
          expense_type_name: 'Servicios',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ]
      
      const fallbackVariable: VariableExpense[] = [
        {
          id: 1,
          name: 'Almuerzo',
          unit_value: '12000',
          quantity: 1,
          total: '12000',
          expense_date: new Date().toISOString(),
          description: 'Almuerzo diario',
          created_at: new Date().toISOString(),
          expense_type_name: 'Comida',
          expense_type: 'food',
          personas: 'Jako',
          cantidadPersonas: 1
        },
        {
          id: 2,
          name: 'Transporte',
          unit_value: '3000',
          quantity: 2,
          total: '6000',
          expense_date: new Date().toISOString(),
          description: 'Transporte público',
          created_at: new Date().toISOString(),
          expense_type_name: 'Transporte',
          expense_type: 'transport',
          personas: 'Yuri',
          cantidadPersonas: 2
        },
        {
          id: 3,
          name: 'Café',
          unit_value: '2500',
          quantity: 2,
          total: '5000',
          expense_date: new Date().toISOString(),
          description: 'Café diario',
          created_at: new Date().toISOString(),
          expense_type_name: 'Bebidas',
          expense_type: 'beverages',
          personas: 'Ambos',
          cantidadPersonas: 2
        }
      ]
      
      return {
        scheduledExpenses: fallbackScheduled,
        variableExpenses: fallbackVariable
      }
    }
  }
)

const expensesSlice = createSlice({
  name: 'expenses',
  initialState,
  reducers: {
    setScheduledExpenses: (state, action: PayloadAction<ScheduledExpense[]>) => {
      state.scheduledExpenses = action.payload
    },
    setVariableExpenses: (state, action: PayloadAction<VariableExpense[]>) => {
      state.variableExpenses = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExpenses.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchExpenses.fulfilled, (state, action) => {
        state.loading = false
        state.scheduledExpenses = action.payload.scheduledExpenses
        state.variableExpenses = action.payload.variableExpenses
      })
      .addCase(fetchExpenses.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch expenses'
      })
  },
})

export const { setScheduledExpenses, setVariableExpenses } = expensesSlice.actions
export default expensesSlice.reducer