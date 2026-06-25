import { useRef } from 'react'
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle } from 'lucide-react'

import Modal from '../../../components/shared/modal/Modal'
import { useBulkImport } from '../hooks/useBulkImport'

interface BulkImportModalProps {
    onClose: () => void
    onSuccess: () => void
}

const BulkImportModal = ({ onClose, onSuccess }: BulkImportModalProps) => {
    const inputRef = useRef<HTMLInputElement>(null)
    const { file, isLoading, inserted, error, handleFileChange, handleSubmit, reset } = useBulkImport(onSuccess)

    const handleClose = () => {
        reset()
        onClose()
    }

    return (
        <Modal isOpen title="Importar transacciones" onClose={handleClose}>
            <div className="space-y-4">
                <p className="text-sm text-secondary-500">
                    Sube un archivo <span className="font-medium text-secondary-700">.xlsx</span> exportado desde Bancolombia.
                    Se importarán automáticamente como ingresos o gastos según el signo del valor.
                </p>

                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className={`w-full border-2 border-dashed rounded-xl p-6 flex flex-col items-center gap-3 transition-colors cursor-pointer
                        ${file
                            ? 'border-primary-300 bg-primary-50'
                            : 'border-secondary-200 hover:border-primary-300 hover:bg-secondary-50'
                        }`}
                >
                    {file ? (
                        <>
                            <FileSpreadsheet size={28} className="text-primary-500" />
                            <div className="text-center">
                                <p className="text-sm font-medium text-secondary-800">{file.name}</p>
                                <p className="text-xs text-secondary-400 mt-0.5">
                                    {(file.size / 1024).toFixed(1)} KB
                                </p>
                            </div>
                            <span className="text-xs text-primary-600 font-medium">Cambiar archivo</span>
                        </>
                    ) : (
                        <>
                            <Upload size={28} className="text-secondary-400" />
                            <div className="text-center">
                                <p className="text-sm font-medium text-secondary-700">Seleccionar archivo</p>
                                <p className="text-xs text-secondary-400 mt-0.5">Solo archivos .xlsx</p>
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

                {inserted !== null && (
                    <div className="flex items-center gap-3 p-3 bg-success-50 border border-success-200 rounded-xl">
                        <CheckCircle2 size={18} className="text-success-600 shrink-0" />
                        <p className="text-sm text-success-700 font-medium">
                            {inserted} transacciones importadas correctamente
                        </p>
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
                        className="flex-1 py-2.5 border border-secondary-200 text-secondary-700 font-medium rounded-xl hover:bg-secondary-50 transition-colors text-sm"
                    >
                        {inserted !== null ? 'Cerrar' : 'Cancelar'}
                    </button>
                    {inserted === null && (
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={!file || isLoading}
                            className="flex-1 py-2.5 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 active:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm"
                        >
                            {isLoading ? 'Importando...' : 'Importar'}
                        </button>
                    )}
                </div>
            </div>
        </Modal>
    )
}

export default BulkImportModal
