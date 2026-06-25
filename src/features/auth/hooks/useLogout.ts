import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'

import { clearCredentials } from '../store/auth.slice'
import { tokenStorage } from '../utils/token.storage'
import webServices from '../../../utils/webservices'

export const useLogout = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()

    return () => {
        tokenStorage.remove()
        webServices.clearAuthToken()
        dispatch(clearCredentials())
        navigate('/login', { replace: true })
    }
}
