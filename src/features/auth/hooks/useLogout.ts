import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'

import { clearCredentials } from '../store/auth.slice'
import { tokenStorage } from '../utils/token.storage'
import webServices from '../../../utils/webservices'

export const useLogout = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    return () => {
        tokenStorage.remove()
        webServices.clearAuthToken()
        dispatch(clearCredentials())
        queryClient.removeQueries({ queryKey: ['user-profile'] })
        navigate('/login', { replace: true })
    }
}
