import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Pencil, X, Check } from 'lucide-react'

import Modal from '../../../components/shared/modal/Modal'
import UserAvatar from './UserAvatar'
import { updateSalary } from '../../../store/slices/salarySlice'
import { useUserPreferences } from '../../../features/profile/context/UserPreferencesContext'
import type { AppDispatch, RootState } from '../../../store'
import type { DrawerUser } from '../types/account.types'

interface ProfileModalProps {
    isOpen: boolean
    onClose: () => void
    user: DrawerUser | null
}

const ProfileModal = ({ isOpen, onClose, user }: ProfileModalProps) => {
    const dispatch = useDispatch<AppDispatch>()
    const { salary, updating } = useSelector((state: RootState) => state.salary)

    const [editing, setEditing] = useState(false)
    const [inputValue, setInputValue] = useState('')
    const [inputError, setInputError] = useState('')

    const { formatCurrency } = useUserPreferences()
    const currentAmount = salary ? parseFloat(salary.amount) : 0

    const handleEditClick = () => {
        setInputValue(String(currentAmount))
        setInputError('')
        setEditing(true)
    }

    const handleCancel = () => {
        setEditing(false)
        setInputError('')
    }

    const handleSave = async () => {
        const amount = parseFloat(inputValue.replace(/,/g, ''))

        if (isNaN(amount) || amount <= 0) {
            setInputError('Ingresa un valor válido mayor a cero')
            return
        }

        const result = await dispatch(updateSalary(amount))
        if (updateSalary.fulfilled.match(result)) {
            setEditing(false)
        } else {
            setInputError('No se pudo actualizar el salario. Intenta de nuevo.')
        }
    }

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Mi perfil">
            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <UserAvatar size="lg" />
                    <div>
                        <p className="text-base font-semibold text-secondary-900 dark:text-white">
                            {user?.full_name ?? '—'}
                        </p>
                        <p className="text-sm text-secondary-500 dark:text-secondary-400">{user?.email ?? '—'}</p>
                    </div>
                </div>

                <div className="border-t border-secondary-100 dark:border-secondary-700 pt-5">
                    <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-3">
                        Salario mensual
                    </p>

                    {!editing ? (
                        <div className="flex items-center justify-between">
                            <span className="text-xl font-bold text-primary-600">
                                {currentAmount > 0 ? formatCurrency(currentAmount) : '—'}
                            </span>
                            <button
                                onClick={handleEditClick}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-secondary-600 dark:text-secondary-300 border border-secondary-200 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-700 hover:border-secondary-300 transition-colors"
                            >
                                <Pencil size={13} />
                                Editar
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="relative flex-1">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-secondary-400 font-medium">
                                        $
                                    </span>
                                    <input
                                        type="number"
                                        value={inputValue}
                                        onChange={e => { setInputValue(e.target.value); setInputError('') }}
                                        onKeyDown={e => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') handleCancel() }}
                                        className="w-full pl-7 pr-4 py-2 text-sm border border-secondary-300 dark:border-secondary-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white placeholder:text-secondary-400 dark:placeholder:text-secondary-500"
                                        placeholder="0"
                                        min={1}
                                        autoFocus
                                    />
                                </div>
                                <span className="text-sm text-secondary-400 font-medium">COP</span>
                            </div>

                            {inputError && (
                                <p className="text-xs text-red-500">{inputError}</p>
                            )}

                            <div className="flex gap-2">
                                <button
                                    onClick={handleSave}
                                    disabled={updating}
                                    className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    <Check size={13} />
                                    {updating ? 'Guardando…' : 'Guardar'}
                                </button>
                                <button
                                    onClick={handleCancel}
                                    disabled={updating}
                                    className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-secondary-600 dark:text-secondary-300 border border-secondary-200 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-700 disabled:opacity-50 transition-colors"
                                >
                                    <X size={13} />
                                    Cancelar
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </Modal>
    )
}

export default ProfileModal
