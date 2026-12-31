import { useState } from 'react'
import { useSelector } from 'react-redux'

import { bulkImportTransactions, detectImportColumns } from '../api/transactions.api'
import type { RootState } from '../../../store'
import type { BulkImportResult } from '../types/transactions.types'
import type { ColumnDetectionResult } from '../api/transactions.api'

type ConfirmedMapping = { date_col: number; name_col: number; value_col: number }

export type ImportSourceType = 'bancolombia' | 'bancolombia_tc'

interface UseBulkImportResult {
    file: File | null
    isLoading: boolean
    isDetecting: boolean
    result: BulkImportResult | null
    error: string | null
    isBlocked: boolean
    columnDetection: ColumnDetectionResult | null
    needsMapping: boolean
    isTcMismatch: boolean
    sourceType: ImportSourceType
    setSourceType: (s: ImportSourceType) => void
    tcDebtId: string
    setTcDebtId: (id: string) => void
    handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void
    handleSubmit: (mapping?: ConfirmedMapping) => Promise<void>
    reset: () => void
}

export const useBulkImport = (onSuccess: () => void): UseBulkImportResult => {
    const userId = useSelector((state: RootState) => state.shared.user_id)

    const [file, setFile] = useState<File | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [isDetecting, setIsDetecting] = useState(false)
    const [result, setResult] = useState<BulkImportResult | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [isBlocked, setIsBlocked] = useState(false)
    const [columnDetection, setColumnDetection] = useState<ColumnDetectionResult | null>(null)
    const [needsMapping, setNeedsMapping] = useState(false)
    const [sourceType, setSourceType] = useState<ImportSourceType>('bancolombia')
    const [tcDebtId, setTcDebtId] = useState('')

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0] ?? null
        setFile(selected)
        setResult(null)
        setError(null)
        setColumnDetection(null)
        setNeedsMapping(false)

        if (!selected) return

        // Skip column detection for TC — format is fixed and well-known
        if (sourceType === 'bancolombia_tc') return

        setIsDetecting(true)
        try {
            const res = await detectImportColumns(userId, selected)
            if (res.success) {
                setColumnDetection(res.data)
                if (!res.data.is_tc_format) setNeedsMapping(!res.data.is_known)
            }
        } catch {
            // Silent fallback: no mapping UI, will use Bancolombia defaults on import
        } finally {
            setIsDetecting(false)
        }
    }

    const handleSubmit = async (mapping?: ConfirmedMapping) => {
        if (!file) return
        setIsLoading(true)
        setError(null)
        try {
            const paymentSource = sourceType !== 'bancolombia' ? sourceType : undefined

            // Use provided mapping, or the saved one if known, or nothing (Bancolombia defaults)
            // TC skips column mapping entirely
            const resolvedMapping: ConfirmedMapping | undefined = sourceType === 'bancolombia_tc'
                ? undefined
                : (mapping ??
                    (columnDetection?.is_known && isCompleteMapping(columnDetection.mapping)
                        ? (columnDetection.mapping as ConfirmedMapping)
                        : undefined))

            const response = await bulkImportTransactions(userId, file, resolvedMapping, paymentSource, tcDebtId || undefined)
            setResult(response.data)
            setNeedsMapping(false)
            onSuccess()
        } catch (err) {
            const msg = err instanceof Error ? err.message : ''
            if (msg.includes('HTTP 409')) {
                setIsBlocked(true)
            } else {
                setError('Error al importar el archivo. Verifica que sea un .xlsx válido.')
            }
        } finally {
            setIsLoading(false)
        }
    }

    const reset = () => {
        setFile(null)
        setResult(null)
        setError(null)
        setIsBlocked(false)
        setColumnDetection(null)
        setNeedsMapping(false)
        setTcDebtId('')
    }

    const isTcMismatch = sourceType === 'bancolombia' && (columnDetection?.is_tc_format ?? false)

    return { file, isLoading, isDetecting, result, error, isBlocked, columnDetection, needsMapping, isTcMismatch, sourceType, setSourceType, tcDebtId, setTcDebtId, handleFileChange, handleSubmit, reset }
}

function isCompleteMapping(m: { date_col: number | null; name_col: number | null; value_col: number | null }): boolean {
    return m.date_col !== null && m.name_col !== null && m.value_col !== null
}
