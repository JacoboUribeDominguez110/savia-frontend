interface NewExpense {
  name: string,
  unit_value: string,
  personas: string,
  quantity: string
}

export const getCreateVariableExpenseErrors = (newExpense: NewExpense) => {
  const newErrors: { [key: string]: string } = {}

  if (!newExpense.name.trim()) {
    newErrors.name = 'El nombre es requerido'
  }

  if (!newExpense.unit_value || isNaN(Number(newExpense.unit_value)) || Number(newExpense.unit_value) <= 0) {
    newErrors.unit_value = 'El valor unidad debe ser un número mayor a 0'
  }

  if (!newExpense.quantity || isNaN(Number(newExpense.quantity)) || Number(newExpense.quantity) <= 0) {
    newErrors.quantity = 'La cantidad de personas debe ser un número mayor a 0'
  }

  return newErrors
}