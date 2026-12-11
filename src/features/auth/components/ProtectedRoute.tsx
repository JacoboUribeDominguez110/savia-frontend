import { useEffect, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'

import { verifyToken } from '../api/auth.api'
import { tokenStorage } from '../utils/token.storage'
import webServices from '../../../utils/webservices'

type Status = 'checking' | 'valid'

const ProtectedRoute = () => {
    const navigate = useNavigate()
    const [status, setStatus] = useState<Status>('checking')

    useEffect(() => {
        const token = tokenStorage.get()

        if (!token) {
            navigate('/login', { replace: true })
            return
        }

        verifyToken()
            .then(() => setStatus('valid'))
            .catch((error: Error) => {
                const isAuthError = /HTTP 40[13]/.test(error?.message ?? '')
                if (isAuthError) {
                    tokenStorage.remove()
                    webServices.clearAuthToken()
                }
                navigate('/login', { replace: true })
            })
    }, [navigate])

    if (status === 'checking') return null

    return <Outlet />
}

export default ProtectedRoute
