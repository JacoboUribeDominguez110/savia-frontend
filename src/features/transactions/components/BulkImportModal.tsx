import { useEffect, useRef, useState } from 'react'
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle, Tag, Clock, MapPin, CreditCard } from 'lucide-react'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

import Modal from '../../../components/shared/modal/Modal'
import CategorizationReviewModal from './CategorizationReviewModal'
import ColumnMappingStep from './ColumnMappingStep'
import { useBulkImport } from '../hooks/useBulkImport'
import { getImportHint } from '../api/transactions.api'
import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import { useDebts } from '../../debts/hooks/useDebts'
import type { RootState } from '../../../store'
import type { ImportHint } from '../api/transactions.api'

interface BulkImportModalProps {
    onClose: () => void
    onSuccess: () => void
}


const HintBanner = ({ h, formatDate }: { h: ImportHint; formatDate: (d: Date, opts: Intl.DateTimeFormatOptions) => string }) => {
    const importedAt = h.last_imported_at ? new Date(h.last_imported_at) : null
    const daysSinceImport = importedAt
        ? Math.floor((Date.now() - importedAt.getTime()) / 86_400_000)
        : null

    if (!h.last_date || h.days_since === null || h.days_since <= 1) return null
    const isUrgent = h.days_since > 7
    return (
        <div className={`flex items-start gap-3 rounded-xl p-3 border ${isUrgent ? 'bg-amber-50 border-amber-200' : 'bg-blue-50 border-blue-200'}`}>
            <Clock size={16} className={`shrink-0 mt-0.5 ${isUrgent ? 'text-amber-500' : 'text-blue-400'}`} />
            <div>
                {importedAt && daysSinceImport !== null ? (
                    <p className={`text-sm font-medium ${isUrgent ? 'text-amber-700' : 'text-blue-700'}`}>
                        Último import: hace {daysSinceImport === 0 ? 'hoy' : `${daysSinceImport} día${daysSinceImport !== 1 ? 's' : ''}`}
                    </p>
                ) : (
                    <p className={`text-sm font-medium ${isUrgent ? 'text-amber-700' : 'text-blue-700'}`}>
                        Última transacción: {formatDate(new Date(h.last_date + 'T00:00:00'), { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                )}
                <p className={`text-xs mt-0.5 ${isUrgent ? 'text-amber-600' : 'text-blue-500'}`}>
                    Importa desde {formatDate(new Date(h.last_date + 'T00:00:00'), { day: 'numeric', month: 'short' })} hasta hoy
                </p>
            </div>
        </div>
    )
}

const BulkImportModal = ({ onClose, onSuccess }: BulkImportModalProps) => {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const inputRef = useRef<HTMLInputElement>(null)
    const { file, isLoading, isDetecting, result, error, isBlocked, columnDetection, needsMapping, isTcMismatch, sourceType, setSourceType, tcDebtId, setTcDebtId, handleFileChange, handleSubmit, reset } = useBulkImport(onSuccess)
    const [showReview, setShowReview] = useState(false)
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const { formatDate } = useUserPreferences()
    const { debts } = useDebts()
    const tcDebts = debts.filter(d => d.category === 'tarjeta' && !d.is_archived)
    const [hint, setHint] = useState<ImportHint | null>(null)

    useEffect(() => {
        getImportHint(userId)
            .then(res => setHint(res.data))
            .catch(() => { /* silently ignore — hint is non-critical */ })
    }, [userId])

    const handleClose = () => {
        reset()
        onClose()
    }

    const hasReviewItems = (result?.uncategorized_groups?.length ?? 0) > 0 || (result?.anonymous_transfers?.length ?? 0) > 0

    if (isBlocked) {
        return (
            <Modal isOpen title="Importar transacciones" onClose={handleClose}>
                <div className="space-y-4">
                    <div className="flex items-start gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50 rounded-xl">
                        <MapPin size={18} className="text-amber-500 shrink-0 mt-0.5" />
                        <div>
                            <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
                                Tienes salidas abiertas
                            </p>
                            <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                                Cierra todas tus salidas antes de importar el extracto bancario, para evitar duplicados.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => { handleClose(); navigate('/dashboard') }}
                        className="w-full py-2.5 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 transition-colors text-sm"
                    >
                        Ver salidas abiertas
                    </button>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="w-full py-2.5 border border-secondary-200 dark:border-secondary-600 text-secondary-700 dark:text-secondary-300 font-medium rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-sm"
                    >
                        Cancelar
                    </button>
                </div>
            </Modal>
        )
    }

    if (showReview && hasReviewItems) {
        return (
            <CategorizationReviewModal
                groups={result!.uncategorized_groups ?? []}
                anonymousTransfers={result!.anonymous_transfers ?? []}
                onClose={handleClose}
                onComplete={() => { onSuccess(); handleClose() }}
            />
        )
    }

    if (needsMapping && columnDetection) {
        return (
            <Modal isOpen title="Mapear columnas" onClose={handleClose}>
                <ColumnMappingStep
                    headers={columnDetection.headers}
                    initialMapping={columnDetection.mapping}
                    onConfirm={mapping => handleSubmit(mapping)}
                    isLoading={isLoading}
                />
            </Modal>
        )
    }

    const uncategorizedCount = result?.uncategorized_groups?.reduce((s, g) => s + g.count, 0) ?? 0
    const anonymousCount = result?.anonymous_transfers?.length ?? 0

    return (
        <Modal isOpen title="Importar transacciones" onClose={handleClose}>
            <div className="space-y-4">
                <div className="space-y-1.5">
                    <p className="text-xs font-medium text-secondary-600 dark:text-secondary-400">Tipo de extracto</p>
                    <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={() => { setSourceType('bancolombia'); reset() }}
                            className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-colors ${sourceType === 'bancolombia' ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400' : 'border-secondary-200 dark:border-secondary-600 text-secondary-600 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700'}`}
                        >
                            <Upload size={14} className="shrink-0" />
                            Cuenta / ahorros
                        </button>
                        <button
                            type="button"
                            onClick={() => { setSourceType('bancolombia_tc'); reset() }}
                            className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-colors ${sourceType === 'bancolombia_tc' ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400' : 'border-secondary-200 dark:border-secondary-600 text-secondary-600 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700'}`}
                        >
                            <CreditCard size={14} className="shrink-0" />
                            Tarjeta de crédito
                        </button>
                    </div>
                </div>

                {isTcMismatch && (
                    <div className="flex items-start justify-between gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50 rounded-xl">
                        <div className="flex items-start gap-2 min-w-0">
                            <CreditCard size={15} className="text-amber-500 shrink-0 mt-0.5" />
                            <p className="text-sm text-amber-700 dark:text-amber-400">
                                Este archivo parece ser un extracto de tarjeta de crédito.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setSourceType('bancolombia_tc')}
                            className="shrink-0 text-xs font-semibold text-amber-700 dark:text-amber-400 underline underline-offset-2 hover:text-amber-900 transition-colors"
                        >
                            Cambiar a TC
                        </button>
                    </div>
                )}

                {sourceType === 'bancolombia_tc' && tcDebts.length > 0 && (
                    <div>
                        <label className="block text-xs font-medium text-secondary-700 dark:text-secondary-300 mb-1.5">
                            Vincular a tarjeta (opcional)
                        </label>
                        <select
                            value={tcDebtId}
                            onChange={e => setTcDebtId(e.target.value)}
                            className="w-full px-3 py-2 text-sm border border-secondary-200 dark:border-secondary-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white"
                        >
                            <option value="">Sin vincular</option>
                            {tcDebts.map(d => (
                                <option key={d.id} value={d.id}>{d.name} · {d.creditor_name}</option>
                            ))}
                        </select>
                    </div>
                )}

                {hint && sourceType === 'bancolombia' && !isTcMismatch && <HintBanner h={hint} formatDate={formatDate} />}

                {columnDetection?.is_known && sourceType === 'bancolombia' && (
                    <div className="flex items-center gap-2 px-3 py-2 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-xl">
                        <CheckCircle2 size={14} className="text-primary-500 shrink-0" />
                        <p className="text-xs text-primary-700 dark:text-primary-400">Formato guardado — columnas detectadas automáticamente</p>
                    </div>
                )}

                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className={`w-full border-2 border-dashed rounded-xl p-6 flex flex-col items-center gap-3 transition-colors cursor-pointer
                        ${file
                            ? 'border-primary-300 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-secondary-200 dark:border-secondary-600 hover:border-primary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700/50'
                        }`}
                >
                    {file ? (
                        <>
                            <FileSpreadsheet size={28} className="text-primary-500" />
                            <div className="text-center">
                                <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200">{file.name}</p>
                                <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">
                                    {(file.size / 1024).toFixed(1)} KB
                                </p>
                            </div>
                            <span className="text-xs text-primary-600 font-medium">Cambiar archivo</span>
                        </>
                    ) : (
                        <>
                            <Upload size={28} className="text-secondary-400" />
                            <div className="text-center">
                                <p className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Seleccionar archivo</p>
                                <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">Solo archivos .xlsx</p>
                            </div>
                        </>
                    )}
                </button>

                <input
                    ref={inputRef}
                    type="file"
                    accept=".xlsx"
                    className="hidden"
                    onChange={handleFileChange}
                />

                {result !== null && (
                    <div className="space-y-2">
                        {result.inserted > 0 && (
                            <div className="rounded-xl border border-success-200 bg-success-50 dark:bg-success-900/20 dark:border-success-700/50 p-3 space-y-1.5">
                                <div className="flex items-center gap-3">
                                    <CheckCircle2 size={18} className="text-success-600 shrink-0" />
                                    <p className="text-sm text-success-700 dark:text-success-400 font-medium">
                                        {result.inserted} transaccion{result.inserted !== 1 ? 'es' : ''} importada{result.inserted !== 1 ? 's' : ''}
                                    </p>
                                </div>
                                {result.categorized > 0 && (
                                    <p className="text-xs text-success-600 dark:text-success-500 pl-7">
                                        {result.categorized} categorizada{result.categorized !== 1 ? 's' : ''} automáticamente
                                    </p>
                                )}
                                {uncategorizedCount > 0 && (
                                    <p className="text-xs text-secondary-500 pl-7">
                                        {uncategorizedCount} sin presupuesto asignado
                                    </p>
                                )}
                                {anonymousCount > 0 && (
                                    <p className="text-xs text-secondary-500 pl-7">
                                        {anonymousCount} transferencias sin identificar
                                    </p>
                                )}
                            </div>
                        )}
                        {result.skipped > 0 && (
                            <div className={`flex items-start gap-3 rounded-xl p-3 border ${result.inserted === 0 ? 'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-700/50' : 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-700/50'}`}>
                                <AlertCircle size={16} className={`shrink-0 mt-0.5 ${result.inserted === 0 ? 'text-amber-500' : 'text-blue-400'}`} />
                                <div>
                                    <p className={`text-sm font-medium ${result.inserted === 0 ? 'text-amber-700 dark:text-amber-300' : 'text-blue-700 dark:text-blue-300'}`}>
                                        {result.inserted === 0
                                            ? 'Estas transacciones ya están registradas'
                                            : `${result.skipped} ya existían`}
                                    </p>
                                    <p className={`text-xs mt-0.5 ${result.inserted === 0 ? 'text-amber-600 dark:text-amber-400' : 'text-blue-500 dark:text-blue-400'}`}>
                                        {result.skipped} omitida{result.skipped !== 1 ? 's' : ''} — el solapamiento entre extractos es normal
                                    </p>
                                </div>
                            </div>
                        )}
                        {(result.tc_payments_skipped ?? 0) > 0 && (
                            <div className="flex items-start gap-3 rounded-xl p-3 border bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-700/50">
                                <CreditCard size={16} className="shrink-0 mt-0.5 text-blue-400" />
                                <div>
                                    <p className="text-sm font-medium text-blue-700 dark:text-blue-300">
                                        {result.tc_payments_skipped} pago{(result.tc_payments_skipped ?? 0) !== 1 ? 's' : ''} de TC omitido{(result.tc_payments_skipped ?? 0) !== 1 ? 's' : ''}
                                    </p>
                                    <p className="text-xs mt-0.5 text-blue-500 dark:text-blue-400">
                                        Estos movimientos ya están registrados como cargos individuales de la tarjeta
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {error && (
                    <div className="flex items-center gap-3 p-3 bg-red-50 border border-red-200 rounded-xl">
                        <AlertCircle size={18} className="text-red-500 shrink-0" />
                        <p className="text-sm text-red-600">{error}</p>
                    </div>
                )}

                <div className="flex gap-3 pt-1">
                    <button
                        type="button"
                        onClick={handleClose}
                        className="flex-1 py-2.5 border border-secondary-200 dark:border-secondary-600 text-secondary-700 dark:text-secondary-300 font-medium rounded-xl hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-sm"
                    >
                        {result !== null ? t('common.close') : t('common.cancel')}
                    </button>

                    {result === null ? (
                        <button
                            type="button"
                            onClick={() => handleSubmit()}
                            disabled={!file || isLoading || isDetecting}
                            className="flex-1 py-2.5 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 active:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm"
                        >
                            {isDetecting ? 'Detectando...' : isLoading ? 'Importando...' : t('common.import')}
                        </button>
                    ) : hasReviewItems ? (
                        <button
                            type="button"
                            onClick={() => setShowReview(true)}
                            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 active:bg-primary-700 transition-colors text-sm"
                        >
                            <Tag size={14} />
                            Revisar ({uncategorizedCount + anonymousCount})
                        </button>
                    ) : null}
                </div>
            </div>
        </Modal>
    )
}

export default BulkImportModal
