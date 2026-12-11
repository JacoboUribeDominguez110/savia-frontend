import { useState, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { X, Camera, ImageOff, Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { createFamily } from '../../api/families.api'

interface CreateFamilyModalProps {
    isOpen: boolean
    onClose: () => void
}

const CreateFamilyModal = ({ isOpen, onClose }: CreateFamilyModalProps) => {
    const queryClient = useQueryClient()
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [photoPreview, setPhotoPreview] = useState<string | null>(null)
    const fileRef = useRef<HTMLInputElement>(null)
    const { t } = useTranslation()

    const { mutate, isPending, error, reset } = useMutation({
        mutationFn: () => createFamily({
            name: name.trim(),
            ...(description.trim() && { description: description.trim() }),
        }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['families'] })
            handleClose()
        },
    })

    const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        if (photoPreview) URL.revokeObjectURL(photoPreview)
        setPhotoPreview(URL.createObjectURL(file))
    }

    const handleRemovePhoto = () => {
        if (photoPreview) URL.revokeObjectURL(photoPreview)
        setPhotoPreview(null)
        if (fileRef.current) fileRef.current.value = ''
    }

    const handleClose = () => {
        setName('')
        setDescription('')
        handleRemovePhoto()
        reset()
        onClose()
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!name.trim() || isPending) return
        mutate()
    }

    return createPortal(
        <>
            <div
                onClick={handleClose}
                className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-200 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            />

            <div
                className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-200 pointer-events-none ${isOpen ? 'opacity-100' : 'opacity-0'}`}
            >
                <div
                    onClick={e => e.stopPropagation()}
                    className={`bg-white dark:bg-secondary-800 rounded-2xl shadow-2xl w-full max-w-md pointer-events-auto transition-transform duration-200 ${isOpen ? 'scale-100' : 'scale-95'}`}
                >
                    <div className="flex items-center justify-between px-6 py-4 border-b border-secondary-100 dark:border-secondary-700">
                        <h2 className="text-base font-semibold text-secondary-900 dark:text-white">{t('families.createModal.title')}</h2>
                        <button
                            onClick={handleClose}
                            className="p-1.5 rounded-lg text-secondary-400 hover:text-secondary-600 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
                        >
                            <X size={17} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
                        <div className="flex flex-col items-center gap-2">
                            <div
                                onClick={() => fileRef.current?.click()}
                                className="relative w-20 h-20 rounded-2xl overflow-hidden cursor-pointer group"
                            >
                                {photoPreview ? (
                                    <>
                                        <img src={photoPreview} alt="preview" className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <Camera size={18} className="text-white" />
                                        </div>
                                    </>
                                ) : (
                                    <div className="w-full h-full bg-secondary-100 dark:bg-secondary-700 flex flex-col items-center justify-center gap-1 group-hover:bg-secondary-200 dark:group-hover:bg-secondary-600 transition-colors">
                                        <ImageOff size={20} className="text-secondary-300" />
                                        <Camera size={14} className="text-secondary-400" />
                                    </div>
                                )}
                            </div>
                            <div className="flex items-center gap-3 text-xs text-secondary-400">
                                <button type="button" onClick={() => fileRef.current?.click()} className="text-primary-600 font-medium hover:underline">
                                    {photoPreview ? t('families.createModal.changePhoto') : t('families.createModal.addPhoto')}
                                </button>
                                {photoPreview && (
                                    <>
                                        <span>·</span>
                                        <button type="button" onClick={handleRemovePhoto} className="hover:text-secondary-600 transition-colors">
                                            {t('families.createModal.removePhoto')}
                                        </button>
                                    </>
                                )}
                            </div>
                            <input
                                ref={fileRef}
                                type="file"
                                accept="image/*"
                                onChange={handlePhoto}
                                className="hidden"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-medium text-secondary-600 dark:text-secondary-300 mb-1.5 block">
                                {t('common.name')} <span className="text-accent-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder={t('families.createModal.namePlaceholder')}
                                autoFocus
                                className="w-full px-3 py-2.5 rounded-xl border border-secondary-200 dark:border-secondary-700 text-sm text-secondary-900 dark:text-white bg-white dark:bg-secondary-700 placeholder-secondary-400 focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-medium text-secondary-600 dark:text-secondary-300 mb-1.5 block">{t('common.description')}</label>
                            <textarea
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                placeholder={t('families.createModal.descriptionPlaceholder')}
                                rows={3}
                                className="w-full px-3 py-2.5 rounded-xl border border-secondary-200 dark:border-secondary-700 text-sm text-secondary-900 dark:text-white bg-white dark:bg-secondary-700 placeholder-secondary-400 focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 resize-none transition-all"
                            />
                        </div>

                        {error && (
                            <p className="text-xs text-accent-600">{t('families.createModal.errorCreating')}</p>
                        )}

                        <div className="flex gap-3 pt-1">
                            <button
                                type="button"
                                onClick={handleClose}
                                disabled={isPending}
                                className="flex-1 py-2.5 rounded-xl border border-secondary-200 dark:border-secondary-700 text-sm font-medium text-secondary-600 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700 disabled:opacity-40 transition-colors"
                            >
                                {t('common.cancel')}
                            </button>
                            <button
                                type="submit"
                                disabled={!name.trim() || isPending}
                                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-all"
                            >
                                {isPending && <Loader2 size={13} className="animate-spin" />}
                                {t('families.createModal.createFamily')}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>,
        document.body
    )
}

export default CreateFamilyModal
