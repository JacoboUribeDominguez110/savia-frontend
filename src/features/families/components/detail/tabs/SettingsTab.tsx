import { useState } from 'react'
import { Camera, ImageOff, Shield, LogOut, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import type { Family } from '../../../types/families.types'

interface SettingsTabProps {
    family: Family
}

const SettingsTab = ({ family }: SettingsTabProps) => {
    const [name, setName] = useState(family.name)
    const [description, setDescription] = useState(family.description ?? '')
    const isOwner = family.role === 'admin'
    const { t } = useTranslation()

    return (
        <div className="space-y-6">
            <div>
                <h4 className="text-sm font-semibold text-secondary-700 dark:text-secondary-200 mb-4">Información de la familia</h4>

                <div className="flex flex-col items-center mb-5">
                    {family.photo_url ? (
                        <img src={family.photo_url} alt={family.name} className="w-20 h-20 rounded-2xl object-cover" />
                    ) : (
                        <div className="w-20 h-20 rounded-2xl bg-secondary-100 dark:bg-secondary-700 flex flex-col items-center justify-center gap-1">
                            <ImageOff size={22} className="text-secondary-300 dark:text-secondary-500" />
                            <span className="text-xs text-secondary-400 dark:text-secondary-500">Sin foto</span>
                        </div>
                    )}
                    {isOwner && (
                        <button className="mt-2 flex items-center gap-1.5 text-xs text-primary-600 hover:text-primary-700 font-medium transition-colors">
                            <Camera size={12} />
                            {family.photo_url ? t('families.createModal.changePhoto') : t('families.createModal.addPhoto')}
                        </button>
                    )}
                </div>

                <div className="space-y-3">
                    <div>
                        <label className="text-xs font-medium text-secondary-600 dark:text-secondary-300 mb-1 block">{t('common.name')}</label>
                        <input
                            value={name}
                            onChange={e => setName(e.target.value)}
                            disabled={!isOwner}
                            className="w-full px-3 py-2.5 rounded-xl border border-secondary-200 dark:border-secondary-700 text-sm text-secondary-900 dark:text-white bg-white dark:bg-secondary-700 focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 disabled:bg-secondary-50 dark:disabled:bg-secondary-700/50 disabled:text-secondary-400 transition-all"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-medium text-secondary-600 dark:text-secondary-300 mb-1 block">{t('common.description')}</label>
                        <textarea
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            disabled={!isOwner}
                            rows={3}
                            placeholder={t('families.createModal.descriptionPlaceholder')}
                            className="w-full px-3 py-2.5 rounded-xl border border-secondary-200 dark:border-secondary-700 text-sm text-secondary-900 dark:text-white bg-white dark:bg-secondary-700 placeholder-secondary-400 focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 disabled:bg-secondary-50 dark:disabled:bg-secondary-700/50 disabled:text-secondary-400 resize-none transition-all"
                        />
                    </div>
                    {isOwner && (
                        <button className="w-full py-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white text-sm font-medium transition-colors">
                            {t('common.saveChanges')}
                        </button>
                    )}
                </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-secondary-100 dark:border-secondary-700">
                <h4 className="text-sm font-semibold text-secondary-700 dark:text-secondary-200 mb-3">Zona de peligro</h4>

                {isOwner && (
                    <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-secondary-200 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-left group">
                        <Shield size={16} className="text-secondary-400 group-hover:text-secondary-600 shrink-0" />
                        <div>
                            <p className="text-sm font-medium text-secondary-900 dark:text-white">Transferir propiedad</p>
                            <p className="text-xs text-secondary-400">Asigna otro miembro como propietario</p>
                        </div>
                    </button>
                )}

                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-secondary-200 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-left group">
                    <LogOut size={16} className="text-secondary-400 group-hover:text-secondary-600 shrink-0" />
                    <div>
                        <p className="text-sm font-medium text-secondary-900 dark:text-white">Abandonar familia</p>
                        <p className="text-xs text-secondary-400 dark:text-secondary-500">Dejarás de tener acceso a este grupo</p>
                    </div>
                </button>

                {isOwner && (
                    <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-red-200 hover:bg-red-50 transition-colors text-left group">
                        <Trash2 size={16} className="text-red-400 group-hover:text-red-500 shrink-0" />
                        <div>
                            <p className="text-sm font-medium text-red-600">Eliminar familia</p>
                            <p className="text-xs text-red-400">Esta acción no se puede deshacer</p>
                        </div>
                    </button>
                )}
            </div>
        </div>
    )
}

export default SettingsTab
