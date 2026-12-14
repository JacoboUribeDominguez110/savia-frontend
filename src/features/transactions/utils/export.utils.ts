import type { Transaction, TransactionPeriod } from '../types/transactions.types'
import { generatePeriodOptions } from '../types/transactions.types'

export const exportTransactionsToCsv = (transactions: Transaction[], period: TransactionPeriod): void => {
    const headers = ['Fecha', 'Nombre', 'Tipo', 'Valor', 'Categoría', 'Presupuesto', 'Notas']

    const rows = transactions.map(t => [
        t.date,
        t.name,
        t.type === 'income' ? 'Ingreso' : 'Gasto',
        t.value.toFixed(2),
        t.category_name ?? 'Sin categoría',
        t.budget_name ?? '',
        t.notes ?? '',
    ])

    const escape = (val: string) => `"${val.replace(/"/g, '""')}"`

    const csv = [
        headers.map(escape).join(','),
        ...rows.map(r => r.map(v => escape(String(v))).join(',')),
    ].join('\n')

    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const today = new Date().toISOString().slice(0, 10)
    const periodLabel = generatePeriodOptions().find(p => p.value === period)?.label ?? period
    link.href = url
    link.download = `transacciones-${periodLabel.replace(/\s+/g, '-')}-${today}.csv`
    link.click()
    URL.revokeObjectURL(url)
}
