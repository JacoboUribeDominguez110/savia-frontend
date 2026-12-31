export interface LoginPayload {
    email: string
    password: string
}

export interface AuthUser {
    id: string
    email: string
    full_name: string
    is_admin: boolean
    is_beta_tester: boolean
    must_change_password: boolean
    balance_adjustment: number
}

export interface LoginResponse {
    user: AuthUser
    token: string
}

export interface VerifyTokenResponse {
    valid: boolean
    userId: string
    expiresAt: string
}
