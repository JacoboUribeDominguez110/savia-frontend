export interface UserProfile {
    id: string
    email: string
    full_name: string
    profile_picture_url: string | null
    default_currency: string
    timezone: string
}

export interface UpdateProfilePayload {
    full_name: string
    email: string
    default_currency: string
    timezone: string
}

export interface ChangePasswordPayload {
    currentPassword: string
    newPassword: string
}

export interface SalaryResult {
    full_name: string
    amount: number
}

export const SUPPORTED_CURRENCIES = [
    { value: 'COP', label: 'COP — Peso colombiano' },
    { value: 'USD', label: 'USD — Dólar estadounidense' },
    { value: 'EUR', label: 'EUR — Euro' },
    { value: 'MXN', label: 'MXN — Peso mexicano' },
] as const

export const SUPPORTED_TIMEZONES = [
    { value: 'America/Bogota',       label: 'Bogotá (UTC-5)' },
    { value: 'America/Lima',         label: 'Lima (UTC-5)' },
    { value: 'America/Guayaquil',    label: 'Quito (UTC-5)' },
    { value: 'America/Caracas',      label: 'Caracas (UTC-4)' },
    { value: 'America/Santiago',     label: 'Santiago (UTC-3)' },
    { value: 'America/Buenos_Aires', label: 'Buenos Aires (UTC-3)' },
    { value: 'America/Mexico_City',  label: 'Ciudad de México (UTC-6)' },
    { value: 'America/New_York',     label: 'Nueva York (UTC-5/-4)' },
    { value: 'America/Los_Angeles',  label: 'Los Ángeles (UTC-8/-7)' },
    { value: 'Europe/Madrid',        label: 'Madrid (UTC+1/+2)' },
    { value: 'UTC',                  label: 'UTC' },
] as const
