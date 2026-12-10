import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getProfile, updateProfile, changePassword } from '../api/profile.api'
import type { UpdateProfilePayload, ChangePasswordPayload } from '../types/profile.types'

export const useProfile = () => {
    const queryClient = useQueryClient()
    const [profileError, setProfileError] = useState<string | null>(null)
    const [profileSuccess, setProfileSuccess] = useState(false)
    const [passwordError, setPasswordError] = useState<string | null>(null)
    const [passwordSuccess, setPasswordSuccess] = useState(false)

    const { data: profile, isLoading } = useQuery({
        queryKey: ['profile'],
        queryFn: () => getProfile().then(res => res.data),
        staleTime: 5 * 60 * 1000,
    })

    const profileMutation = useMutation({
        mutationFn: (payload: UpdateProfilePayload) => updateProfile(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['profile'] })
            queryClient.invalidateQueries({ queryKey: ['user-profile'] })
            setProfileSuccess(true)
            setProfileError(null)
            setTimeout(() => setProfileSuccess(false), 3000)
        },
        onError: (err: { message?: string }) => {
            setProfileError(err.message ?? 'No se pudo actualizar el perfil')
            setProfileSuccess(false)
        },
    })

    const passwordMutation = useMutation({
        mutationFn: (payload: ChangePasswordPayload) => changePassword(payload),
        onSuccess: () => {
            setPasswordSuccess(true)
            setPasswordError(null)
            setTimeout(() => setPasswordSuccess(false), 3000)
        },
        onError: (err: { message?: string }) => {
            setPasswordError(err.message ?? 'No se pudo cambiar la contraseña')
            setPasswordSuccess(false)
        },
    })

    return {
        profile,
        isLoading,
        updateProfile: (payload: UpdateProfilePayload) => {
            setProfileError(null)
            setProfileSuccess(false)
            profileMutation.mutate(payload)
        },
        isUpdatingProfile: profileMutation.isPending,
        profileError,
        profileSuccess,
        changePassword: (payload: ChangePasswordPayload) => {
            setPasswordError(null)
            setPasswordSuccess(false)
            passwordMutation.mutate(payload)
        },
        isChangingPassword: passwordMutation.isPending,
        passwordError,
        passwordSuccess,
    }
}
