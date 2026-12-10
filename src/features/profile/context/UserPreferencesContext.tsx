import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getProfile } from '../api/profile.api'
import { FormatterContext, CurrencyFormatter } from '../../../utils/format'

interface UserPreferencesContextValue {
    currency: string
    timezone: string
    formatCurrency: (value: number) => string
    formatDate: (date: Date | string, options?: Intl.DateTimeFormatOptions) => string
}

const UserPreferencesContext = createContext<UserPreferencesContextValue | null>(null)

export const UserPreferencesProvider = ({ children }: { children: ReactNode }) => {
    const { data: profile } = useQuery({
        queryKey: ['profile'],
        queryFn: () => getProfile().then(res => res.data),
        staleTime: 5 * 60 * 1000,
    })

    const currency = profile?.default_currency ?? 'COP'
    const timezone = profile?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone

    const currencyFormatter = useMemo(
        () => new FormatterContext(new CurrencyFormatter(currency)),
        [currency]
    )

    const value = useMemo((): UserPreferencesContextValue => ({
        currency,
        timezone,
        formatCurrency: (n) => currencyFormatter.format(n),
        formatDate: (date, options = {}) => {
            const d = typeof date === 'string' ? new Date(date) : date
            return new Intl.DateTimeFormat('es-CO', { timeZone: timezone, ...options }).format(d)
        },
    }), [currency, timezone, currencyFormatter])

    return (
        <UserPreferencesContext.Provider value={value}>
            {children}
        </UserPreferencesContext.Provider>
    )
}

export const useUserPreferences = () => {
    const ctx = useContext(UserPreferencesContext)
    if (!ctx) throw new Error('useUserPreferences must be used within UserPreferencesProvider')
    return ctx
}
