import type { Transaction, TransactionPeriod } from '../types/transactions.types'
import { generatePeriodOptions } from '../types/transactions.types'

export const exportMonthlySummaryToPdf = (
    transactions: Transaction[],
    period: TransactionPeriod,
    formatCurrency: (n: number) => string,
): void => {
    const expenses = transactions.filter(t => t.type === 'expense')
    const incomes = transactions.filter(t => t.type === 'income')
    const totalIncome = incomes.reduce((sum, t) => sum + t.value, 0)
    const totalExpenses = expenses.reduce((sum, t) => sum + t.value, 0)
    const balance = totalIncome - totalExpenses

    const categoryMap = new Map<string, number>()
    expenses.forEach(t => {
        const cat = t.category_name ?? 'Sin categoría'
        categoryMap.set(cat, (categoryMap.get(cat) ?? 0) + t.value)
    })
    const categories = Array.from(categoryMap.entries()).sort((a, b) => b[1] - a[1])

    const periodLabel = generatePeriodOptions().find(p => p.value === period)?.label ?? period
    const today = new Date().toLocaleDateString('es-CO', { day: '2-digit', month: 'long', year: 'numeric' })

    const categoryRows = categories.map(([name, amount]) => {
        const pct = totalExpenses > 0 ? ((amount / totalExpenses) * 100).toFixed(1) : '0.0'
        return `
          <tr>
            <td style="padding:6px 8px;border-bottom:1px solid #f1f5f9;">${name}</td>
            <td style="padding:6px 8px;border-bottom:1px solid #f1f5f9;text-align:right;">${formatCurrency(amount)}</td>
            <td style="padding:6px 8px;border-bottom:1px solid #f1f5f9;text-align:right;color:#64748b;">${pct}%</td>
          </tr>`
    }).join('')

    const transactionRows = transactions.slice(0, 50).map(t => `
          <tr>
            <td style="padding:5px 8px;border-bottom:1px solid #f8fafc;font-size:11px;">${t.date}</td>
            <td style="padding:5px 8px;border-bottom:1px solid #f8fafc;font-size:11px;">${t.name}</td>
            <td style="padding:5px 8px;border-bottom:1px solid #f8fafc;font-size:11px;color:${t.type === 'income' ? '#16a34a' : '#ef4444'};">
              ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.value)}
            </td>
            <td style="padding:5px 8px;border-bottom:1px solid #f8fafc;font-size:11px;color:#64748b;">${t.category_name ?? '—'}</td>
          </tr>`
    ).join('')

    const html = `
      <div style="font-family:system-ui,sans-serif;max-width:800px;margin:0 auto;padding:32px;color:#1e293b;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px;padding-bottom:16px;border-bottom:2px solid #22c55e;">
          <div>
            <h1 style="margin:0;font-size:24px;font-weight:700;color:#22c55e;">Savia</h1>
            <p style="margin:4px 0 0;font-size:14px;color:#64748b;">Resumen financiero · ${periodLabel}</p>
          </div>
          <p style="margin:0;font-size:12px;color:#94a3b8;">Generado el ${today}</p>
        </div>

        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:28px;">
          <div style="background:#f0fdf4;border-radius:12px;padding:16px;">
            <p style="margin:0;font-size:11px;color:#16a34a;font-weight:600;text-transform:uppercase;letter-spacing:.05em;">Ingresos</p>
            <p style="margin:4px 0 0;font-size:20px;font-weight:700;color:#15803d;">${formatCurrency(totalIncome)}</p>
          </div>
          <div style="background:#fef2f2;border-radius:12px;padding:16px;">
            <p style="margin:0;font-size:11px;color:#dc2626;font-weight:600;text-transform:uppercase;letter-spacing:.05em;">Gastos</p>
            <p style="margin:4px 0 0;font-size:20px;font-weight:700;color:#b91c1c;">${formatCurrency(totalExpenses)}</p>
          </div>
          <div style="background:${balance >= 0 ? '#f0fdf4' : '#fef2f2'};border-radius:12px;padding:16px;">
            <p style="margin:0;font-size:11px;color:${balance >= 0 ? '#16a34a' : '#dc2626'};font-weight:600;text-transform:uppercase;letter-spacing:.05em;">Balance</p>
            <p style="margin:4px 0 0;font-size:20px;font-weight:700;color:${balance >= 0 ? '#15803d' : '#b91c1c'};">${balance >= 0 ? '+' : ''}${formatCurrency(balance)}</p>
          </div>
        </div>

        ${categories.length > 0 ? `
        <h2 style="margin:0 0 12px;font-size:14px;font-weight:600;color:#334155;text-transform:uppercase;letter-spacing:.05em;">Desglose por categoría</h2>
        <table style="width:100%;border-collapse:collapse;margin-bottom:28px;">
          <thead>
            <tr style="background:#f8fafc;">
              <th style="padding:8px;text-align:left;font-size:11px;color:#64748b;font-weight:600;border-bottom:2px solid #e2e8f0;">Categoría</th>
              <th style="padding:8px;text-align:right;font-size:11px;color:#64748b;font-weight:600;border-bottom:2px solid #e2e8f0;">Monto</th>
              <th style="padding:8px;text-align:right;font-size:11px;color:#64748b;font-weight:600;border-bottom:2px solid #e2e8f0;">% del total</th>
            </tr>
          </thead>
          <tbody>${categoryRows}</tbody>
        </table>` : ''}

        ${transactions.length > 0 ? `
        <h2 style="margin:0 0 12px;font-size:14px;font-weight:600;color:#334155;text-transform:uppercase;letter-spacing:.05em;">
          Transacciones${transactions.length > 50 ? ' (primeras 50)' : ''}
        </h2>
        <table style="width:100%;border-collapse:collapse;">
          <thead>
            <tr style="background:#f8fafc;">
              <th style="padding:6px 8px;text-align:left;font-size:11px;color:#64748b;font-weight:600;border-bottom:2px solid #e2e8f0;">Fecha</th>
              <th style="padding:6px 8px;text-align:left;font-size:11px;color:#64748b;font-weight:600;border-bottom:2px solid #e2e8f0;">Nombre</th>
              <th style="padding:6px 8px;text-align:left;font-size:11px;color:#64748b;font-weight:600;border-bottom:2px solid #e2e8f0;">Valor</th>
              <th style="padding:6px 8px;text-align:left;font-size:11px;color:#64748b;font-weight:600;border-bottom:2px solid #e2e8f0;">Categoría</th>
            </tr>
          </thead>
          <tbody>${transactionRows}</tbody>
        </table>` : ''}
      </div>
    `

    const div = document.createElement('div')
    div.id = 'savia-print-summary'
    div.style.display = 'none'
    div.innerHTML = html
    document.body.appendChild(div)
    window.print()
    document.body.removeChild(div)
}
