import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import { getProfile, updateProfile, changePassword, getSalary, updateSalary } from '../api/profile.api'
import type { UpdateProfilePayload, ChangePasswordPayload } from '../types/profile.types'
import type { RootState } from '../../../store'

export const useProfile = () => {
    const queryClient = useQueryClient()
    const userId = useSelector((state: RootState) => state.shared.user_id)
    const [profileError, setProfileError] = useState<string | null>(null)
    const [profileSuccess, setProfileSuccess] = useState(false)
    const [passwordError, setPasswordError] = useState<string | null>(null)
    const [passwordSuccess, setPasswordSuccess] = useState(false)
    const [salaryError, setSalaryError] = useState<string | null>(null)
    const [salarySuccess, setSalarySuccess] = useState(false)

    const { data: profile, isLoading } = useQuery({
        queryKey: ['profile'],
        queryFn: () => getProfile().then(res => res.data),
        staleTime: 5 * 60 * 1000,
    })

    const { data: salaryData } = useQuery({
        queryKey: ['salary', userId],
        queryFn: () => getSalary(userId).then(res => res.data),
        enabled: !!userId,
        staleTime: 5 * 60 * 1000,
        retry: false,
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

    const salaryMutation = useMutation({
        mutationFn: (amount: number) => updateSalary(amount),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['salary', userId] })
            setSalarySuccess(true)
            setSalaryError(null)
            setTimeout(() => setSalarySuccess(false), 3000)
        },
        onError: (err: { message?: string }) => {
            setSalaryError(err.message ?? 'No se pudo actualizar el salario')
            setSalarySuccess(false)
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
        salary: salaryData?.amount ?? null,
        updateSalary: (amount: number) => {
            setSalaryError(null)
            setSalarySuccess(false)
            salaryMutation.mutate(amount)
        },
        isUpdatingSalary: salaryMutation.isPending,
        salaryError,
        salarySuccess,
    }
}
