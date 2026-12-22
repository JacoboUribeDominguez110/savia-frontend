import { useEffect, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'

import { verifyToken, getMe } from '../api/auth.api'
import { setCredentials } from '../store/auth.slice'
import { tokenStorage } from '../utils/token.storage'
import webServices from '../../../utils/webservices'
import type { AppDispatch } from '../../../store'

type Status = 'checking' | 'valid'

const ProtectedRoute = () => {
    const navigate = useNavigate()
    const dispatch = useDispatch<AppDispatch>()
    const [status, setStatus] = useState<Status>('checking')

    useEffect(() => {
        const token = tokenStorage.get()

        if (!token) {
            navigate('/login', { replace: true })
            return
        }

        verifyToken()
            .then(() => getMe())
            .then(res => {
                dispatch(setCredentials({ user: res.data, token }))
                setStatus('valid')
            })
            .catch((error: Error) => {
                const isAuthError = /HTTP 40[13]/.test(error?.message ?? '')
                if (isAuthError) {
                    tokenStorage.remove()
                    webServices.clearAuthToken()
                }
                navigate('/login', { replace: true })
            })
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    if (status === 'checking') return null

    return <Outlet />
}

export default ProtectedRoute
