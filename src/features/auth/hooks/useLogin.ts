import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'

import { login } from '../api/auth.api'
import { setCredentials } from '../store/auth.slice'
import { setUserId } from '../../../store/slices/sharedSlice'
import webServices from '../../../utils/webservices'
import { tokenStorage } from '../utils/token.storage'
import { ERROR_MESSAGES, parseHttpStatus } from '../helpers/auth.helpers'

interface UseLoginResult {
    email: string
    setEmail: (v: string) => void
    password: string
    setPassword: (v: string) => void
    remember: boolean
    setRemember: (v: boolean) => void
    isLoading: boolean
    error: string | null
    isValid: boolean
    handleSubmit: (e: React.FormEvent) => Promise<void>
}

export const useLogin = (): UseLoginResult => {
    const dispatch = useDispatch()
    const navigate = useNavigate()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [remember, setRemember] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const isValid = email.trim() !== '' && password.trim() !== ''

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!isValid) return

        setIsLoading(true)
        setError(null)

        try {
            const response = await login({ email: email.trim(), password })
            const { user, token } = response.data

            tokenStorage.save(token)
            webServices.setAuthToken(token)
            dispatch(setCredentials({ user, token }))
            dispatch(setUserId(user.id))

            if (user.must_change_password) {
                navigate('/change-password', { replace: true })
            } else {
                navigate('/dashboard', { replace: true })
            }
        } catch (err) {
            const status = parseHttpStatus(err)
            setError(ERROR_MESSAGES[status ?? 500] ?? ERROR_MESSAGES[500])
        } finally {
            setIsLoading(false)
        }
    }

    return { email, setEmail, password, setPassword, remember, setRemember, isLoading, error, isValid, handleSubmit }
}
