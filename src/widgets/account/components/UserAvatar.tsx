import { User } from 'lucide-react'

import { useUsersFacade } from '../../../features/users'

interface UserAvatarProps {
    size?: 'sm' | 'lg'
    showIndicator?: boolean
}

const SIZE = {
    sm: { wrapper: 'w-6 h-6',   text: 'text-xs',  icon: 14 },
    lg: { wrapper: 'w-14 h-14', text: 'text-lg',  icon: 22 },
}

const getInitials = (name: string) =>
    name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()

const UserAvatar = ({ size = 'sm', showIndicator = false }: UserAvatarProps) => {
    const { profile, isLoading } = useUsersFacade()
    const { wrapper, text, icon } = SIZE[size]

    return (
        <div className={`${wrapper} rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center relative shrink-0 ring-2 ring-white/10 overflow-hidden`}>
            {profile?.profile_picture_url ? (
                <img
                    src={profile.profile_picture_url}
                    alt={profile.full_name}
                    className="w-full h-full object-cover"
                />
            ) : isLoading ? (
                <User size={icon} className="text-white/60" />
            ) : (
                <span className={`text-white font-bold ${text}`}>
                    {profile?.full_name ? getInitials(profile.full_name) : '?'}
                </span>
            )}

            {showIndicator && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-accent-400 rounded-full border border-white" />
            )}
        </div>
    )
}

export default UserAvatar
