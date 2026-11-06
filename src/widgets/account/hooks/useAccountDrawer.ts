import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'

import { useLogout } from '../../../features/auth/hooks/useLogout'
import { getDrawerUserInfo } from '../api/account.api'
import { MENU_ITEMS_CONFIG } from '../data/account.data'
import type { AccountDrawerProps, MenuItem } from '../types/account.types'

export const useAccountDrawer = ({ isOpen, onClose }: AccountDrawerProps) => {
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const logout = useLogout()
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)

    const { data } = useQuery({
        queryKey: ['user-profile'],
        queryFn: () => getDrawerUserInfo().then(res => res.data),
        staleTime: 5 * 60 * 1000,
    })

    useEffect(() => {
        if (!isOpen) return
        const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
        document.addEventListener('keydown', handleKey)
        return () => document.removeEventListener('keydown', handleKey)
    }, [isOpen, onClose])

    useEffect(() => {
        document.body.style.overflow = (isOpen || isProfileModalOpen) ? 'hidden' : ''
        return () => { document.body.style.overflow = '' }
    }, [isOpen, isProfileModalOpen])

    const menuItems: MenuItem[] = MENU_ITEMS_CONFIG.map(item => {
        if (item.label === 'Mi perfil') {
            return { ...item, onClick: () => { onClose(); setIsProfileModalOpen(true) } }
        }
        return { ...item, onClick: item.route ? () => { navigate(item.route!); onClose() } : () => {} }
    })

    const goToCreateFamily = () => {
        onClose()
        if (pathname.startsWith('/families')) {
            window.dispatchEvent(new CustomEvent('families:open-create'))
        } else {
            navigate('/families?create=true')
        }
    }

    return {
        user: data?.user ?? null,
        financialSummary: data?.financial_summary ?? null,
        families: data?.families ?? [],
        logout,
        menuItems,
        goToCreateFamily,
        navigate,
        isProfileModalOpen,
        closeProfileModal: () => setIsProfileModalOpen(false),
    }
}
