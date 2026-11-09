import { useState } from 'react'
import { useSelector } from 'react-redux'

import { bulkImportTransactions } from '../api/transactions.api'
import type { RootState } from '../../../store'
import type { BulkImportResult } from '../types/transactions.types'

interface UseBulkImportResult {
    file: File | null
    isLoading: boolean
    result: BulkImportResult | null
    error: string | null
    handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void
    handleSubmit: () => Promise<void>
    reset: () => void
}

export const useBulkImport = (onSuccess: () => void): UseBulkImportResult => {
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const [file, setFile] = useState<File | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [result, setResult] = useState<BulkImportResult | null>(null)
    const [error, setError] = useState<string | null>(null)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0] ?? null
        setFile(selected)
        setResult(null)
        setError(null)
    }

    const handleSubmit = async () => {
        if (!file) return
        setIsLoading(true)
        setError(null)
        try {
            const response = await bulkImportTransactions(userId, file)
            setResult(response.data)
            onSuccess()
        } catch {
            setError('Error al importar el archivo. Verifica que sea un .xlsx de Bancolombia.')
        } finally {
            setIsLoading(false)
        }
    }

    const reset = () => {
        setFile(null)
        setResult(null)
        setError(null)
    }

    return { file, isLoading, result, error, handleFileChange, handleSubmit, reset }
}
