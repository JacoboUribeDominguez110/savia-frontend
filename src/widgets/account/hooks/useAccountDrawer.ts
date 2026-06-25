import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

import { useLogout } from '../../../features/auth/hooks/useLogout'
import { useUsersFacade } from '../../../features/users'
import { MENU_ITEMS_CONFIG } from '../data/account.data'
import type { AccountDrawerProps, MenuItem } from '../types/account.types'

export const useAccountDrawer = ({ isOpen, onClose }: AccountDrawerProps) => {
    const navigate = useNavigate()
    const logout = useLogout()
    const { profile } = useUsersFacade()

    useEffect(() => {
        if (!isOpen) return
        const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
        document.addEventListener('keydown', handleKey)
        return () => document.removeEventListener('keydown', handleKey)
    }, [isOpen, onClose])

    useEffect(() => {
        document.body.style.overflow = isOpen ? 'hidden' : ''
        return () => { document.body.style.overflow = '' }
    }, [isOpen])

    const menuItems: MenuItem[] = MENU_ITEMS_CONFIG.map(item => ({
        ...item,
        onClick: item.route ? () => { navigate(item.route!); onClose() } : () => {},
    }))

    return { profile, logout, menuItems }
}
