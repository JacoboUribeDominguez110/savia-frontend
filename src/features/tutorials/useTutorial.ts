import { useState, useCallback, useEffect } from 'react'
import { TUTORIALS } from './tutorials.config'
import type { TutorialConfig } from './tutorials.config'

const STORAGE_PREFIX = 'savia_tutorial_seen_'
const VERSION = 'v1'

export const useTutorial = (moduleId: string) => {
    const storageKey = `${STORAGE_PREFIX}${moduleId}_${VERSION}`
    const config: TutorialConfig | undefined = TUTORIALS[moduleId]

    const [isOpen, setIsOpen] = useState(false)
    const [step, setStep] = useState(0)

    useEffect(() => {
        if (!config) return
        try {
            if (!localStorage.getItem(storageKey)) {
                setStep(0)
                setIsOpen(true)
            }
        } catch { /* noop */ }
    }, [config, storageKey])

    const open = useCallback(() => {
        if (!config) return
        setStep(0)
        setIsOpen(true)
    }, [config])

    const close = useCallback(() => {
        setIsOpen(false)
        try { localStorage.setItem(storageKey, '1') } catch { /* noop */ }
    }, [storageKey])

    const next = useCallback(() => {
        if (!config) return
        if (step < config.steps.length - 1) {
            setStep(s => s + 1)
        } else {
            close()
        }
    }, [config, step, close])

    const prev = useCallback(() => {
        setStep(s => Math.max(0, s - 1))
    }, [])

    return { isOpen, step, config, open, close, next, prev }
}
