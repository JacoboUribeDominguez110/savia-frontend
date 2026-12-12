import { useState } from 'react'
import { AlertCircle } from 'lucide-react'

interface Props {
    headers: string[]
    initialMapping: { date_col: number | null; name_col: number | null; value_col: number | null }
    onConfirm: (mapping: { date_col: number; name_col: number; value_col: number }) => void
    isLoading: boolean
}

const FIELD_LABELS = [
    { key: 'date_col' as const,  label: 'Fecha',        hint: 'Columna con la fecha del movimiento' },
    { key: 'name_col' as const,  label: 'Descripción',  hint: 'Columna con el nombre o descripción' },
    { key: 'value_col' as const, label: 'Valor',        hint: 'Columna con el monto (positivo = ingreso, negativo = gasto)' },
]

const ColumnMappingStep = ({ headers, initialMapping, onConfirm, isLoading }: Props) => {
    const [mapping, setMapping] = useState({
        date_col:  initialMapping.date_col  ?? -1,
        name_col:  initialMapping.name_col  ?? -1,
        value_col: initialMapping.value_col ?? -1,
    })

    const isValid = mapping.date_col >= 0 && mapping.name_col >= 0 && mapping.value_col >= 0

    const set = (key: keyof typeof mapping, val: number) =>
        setMapping(prev => ({ ...prev, [key]: val }))

    const handleConfirm = () => {
        if (!isValid) return
        onConfirm({ date_col: mapping.date_col, name_col: mapping.name_col, value_col: mapping.value_col })
    }

    const autoDetected = initialMapping.date_col !== null || initialMapping.name_col !== null || initialMapping.value_col !== null

    return (
        <div className="space-y-4">
            {autoDetected ? (
                <p className="text-sm text-secondary-500 dark:text-secondary-400">
                    Formato no reconocido. Revisa el mapeo de columnas detectado y corrígelo si es necesario.
                </p>
            ) : (
                <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50 rounded-xl">
                    <AlertCircle size={16} className="text-amber-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-amber-700 dark:text-amber-400">
                        No se pudieron detectar las columnas automáticamente. Selecciona manualmente cuál corresponde a cada campo.
                    </p>
                </div>
            )}

            <div className="rounded-xl border border-secondary-100 dark:border-secondary-600 overflow-hidden text-xs">
                <div className="grid grid-cols-4 bg-secondary-50 dark:bg-secondary-700 px-3 py-2 font-medium text-secondary-500 dark:text-secondary-400">
                    <span>Col</span>
                    {headers.slice(0, 3).map((_, i) => (
                        <span key={i} className="truncate">{i < headers.length ? headers[i] || `Col ${i}` : ''}</span>
                    ))}
                </div>
                <div className="grid grid-cols-4 px-3 py-2 text-secondary-700 dark:text-secondary-300 border-t border-secondary-100 dark:border-secondary-600">
                    <span className="text-secondary-400">Cabeceras</span>
                    {headers.slice(0, 3).map((h, i) => (
                        <span key={i} className="truncate font-mono">{h || `—`}</span>
                    ))}
                </div>
                {headers.length > 3 && (
                    <p className="px-3 py-1.5 text-secondary-400 dark:text-secondary-500 border-t border-secondary-100 dark:border-secondary-600">
                        +{headers.length - 3} columnas más
                    </p>
                )}
            </div>

            <div className="space-y-3">
                {FIELD_LABELS.map(({ key, label, hint }) => (
                    <div key={key}>
                        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-1">
                            {label}
                            <span className="ml-1 text-xs font-normal text-secondary-400">{hint}</span>
                        </label>
                        <select
                            value={mapping[key]}
                            onChange={e => set(key, Number(e.target.value))}
                            className="w-full px-3 py-2 border border-secondary-200 dark:border-secondary-600 rounded-xl text-sm bg-white dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        >
                            <option value={-1}>— Seleccionar columna —</option>
                            {headers.map((h, i) => (
                                <option key={i} value={i}>
                                    Col {i}: {h || `(sin nombre)`}
                                </option>
                            ))}
                        </select>
                    </div>
                ))}
            </div>

            <button
                type="button"
                onClick={handleConfirm}
                disabled={!isValid || isLoading}
                className="w-full py-2.5 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 active:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm"
            >
                {isLoading ? 'Importando...' : 'Confirmar e importar'}
            </button>
        </div>
    )
}

export default ColumnMappingStep
