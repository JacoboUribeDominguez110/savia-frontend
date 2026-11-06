import { useState } from 'react'

import type { Debt, OwedItem } from '../types/debts.types'

const INITIAL_DEBTS: Debt[] = [
    {
        id: '1',
        name: 'Crédito hipotecario',
        creditor_name: 'Banco Davivienda',
        original_value: 45_000_000,
        current_value: 38_200_000,
        monthly_payment: 480_000,
        interest_rate: 11.5,
        payment_frequency: 'monthly',
        start_date: '2022-03-01',
        end_date: '2032-03-01',
        due_date: 5,
        category: 'vivienda',
    },
    {
        id: '2',
        name: 'Tarjeta de crédito Visa',
        creditor_name: 'Bancolombia',
        original_value: 890_000,
        current_value: 890_000,
        monthly_payment: 120_000,
        interest_rate: 28,
        payment_frequency: 'monthly',
        start_date: '2025-01-01',
        end_date: '2025-12-01',
        due_date: 15,
        category: 'tarjeta',
    },
    {
        id: '3',
        name: 'Crédito vehículo',
        creditor_name: 'Banco de Bogotá',
        original_value: 18_000_000,
        current_value: 14_500_000,
        monthly_payment: 420_000,
        interest_rate: 14,
        payment_frequency: 'monthly',
        start_date: '2023-06-01',
        end_date: '2027-06-01',
        due_date: 10,
        category: 'vehiculo',
    },
    {
        id: '4',
        name: 'Préstamo personal',
        creditor_name: 'Nequi',
        original_value: 1_500_000,
        current_value: 800_000,
        monthly_payment: 95_000,
        interest_rate: 22,
        payment_frequency: 'monthly',
        start_date: '2024-10-01',
        end_date: '2025-10-01',
        due_date: 20,
        category: 'personal',
    },
]

const INITIAL_OWED: OwedItem[] = [
    {
        id: '1',
        name: 'Juan García',
        amount: 250_000,
        last_payment_date: '2025-04-15',
        expected_payment_date: '2025-06-30',
        notes: 'Para el mercado del viernes',
        status: 'pending',
    },
    {
        id: '2',
        name: 'María Torres',
        amount: 150_000,
        last_payment_date: null,
        expected_payment_date: '2025-05-31',
        notes: 'Préstamo pasaje bus',
        status: 'pending',
    },
    {
        id: '3',
        name: 'Carlos Mendoza',
        amount: 500_000,
        last_payment_date: '2025-03-01',
        expected_payment_date: '2025-07-01',
        notes: 'Cuota apartamento compartido',
        status: 'pending',
    },
]

let nextId = 100

export const useDebts = () => {
    const [debts, setDebts] = useState<Debt[]>(INITIAL_DEBTS)
    const [owedItems, setOwedItems] = useState<OwedItem[]>(INITIAL_OWED)

    const addDebt = (debt: Omit<Debt, 'id'>) =>
        setDebts(prev => [...prev, { ...debt, id: String(nextId++) }])

    const updateDebt = (id: string, debt: Omit<Debt, 'id'>) =>
        setDebts(prev => prev.map(d => d.id === id ? { ...debt, id } : d))

    const removeDebt = (id: string) =>
        setDebts(prev => prev.filter(d => d.id !== id))

    const addOwedItem = (item: Omit<OwedItem, 'id'>) =>
        setOwedItems(prev => [...prev, { ...item, id: String(nextId++) }])

    const updateOwedItem = (id: string, item: Omit<OwedItem, 'id'>) =>
        setOwedItems(prev => prev.map(o => o.id === id ? { ...item, id } : o))

    const removeOwedItem = (id: string) =>
        setOwedItems(prev => prev.filter(o => o.id !== id))

    const markOwedPaid = (id: string) =>
        setOwedItems(prev => prev.map(o => o.id === id ? { ...o, status: 'paid' } : o))

    const totalDebt = debts.reduce((sum, d) => sum + d.current_value, 0)
    const totalOwed = owedItems.filter(o => o.status === 'pending').reduce((sum, o) => sum + o.amount, 0)
    const netBalance = totalOwed - totalDebt
    const monthlyPaymentTotal = debts.reduce((sum, d) => sum + d.monthly_payment, 0)

    return {
        debts,
        owedItems,
        addDebt,
        updateDebt,
        removeDebt,
        addOwedItem,
        updateOwedItem,
        removeOwedItem,
        markOwedPaid,
        totalDebt,
        totalOwed,
        netBalance,
        monthlyPaymentTotal,
    }
}
