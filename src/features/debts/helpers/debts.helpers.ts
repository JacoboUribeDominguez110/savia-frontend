import type { DebtCategory, PaymentFrequency, LoanEstimate } from '../types/debts.types'

export const formatCOP = (value: number) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value)

export const formatDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return '—'
    const normalized = dateStr.includes('T') ? dateStr : dateStr + 'T00:00:00'
    const date = new Date(normalized)
    if (isNaN(date.getTime())) return '—'
    return date.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })
}

export const getInitials = (name: string) =>
    name.split(' ').slice(0, 2).map(w => w[0] ?? '').join('').toUpperCase()

export const CATEGORY_LABELS: Record<DebtCategory, string> = {
    vivienda: 'Vivienda',
    vehiculo: 'Vehículo',
    educacion: 'Educación',
    tarjeta: 'Tarjeta',
    personal: 'Personal',
    otro: 'Otro',
}

export const CATEGORY_COLORS: Record<DebtCategory, string> = {
    vivienda: 'bg-blue-100 text-blue-700',
    vehiculo: 'bg-orange-100 text-orange-700',
    educacion: 'bg-purple-100 text-purple-700',
    tarjeta: 'bg-red-100 text-red-600',
    personal: 'bg-teal-100 text-teal-700',
    otro: 'bg-secondary-100 text-secondary-600',
}

export const FREQUENCY_LABELS: Record<PaymentFrequency, string> = {
    monthly: 'Mensual',
    biweekly: 'Quincenal',
    weekly: 'Semanal',
    annual: 'Anual',
}

const eaToMonthly = (ea: number) => Math.pow(1 + ea / 100, 1 / 12) - 1

export const calculateLoan = (principal: number, ea: number, months: number): LoanEstimate => {
    const r = eaToMonthly(ea)
    const monthlyPayment = r === 0
        ? principal / months
        : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1)
    const totalPayment = monthlyPayment * months
    const totalInterest = totalPayment - principal
    const end = new Date()
    end.setMonth(end.getMonth() + months)
    return {
        monthlyPayment,
        totalPayment,
        totalInterest,
        endDate: end.toLocaleDateString('es-CO', { month: 'short', year: 'numeric' }),
    }
}
