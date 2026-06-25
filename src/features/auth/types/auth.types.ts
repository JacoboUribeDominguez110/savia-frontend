export interface LoginPayload {
    email: string
    password: string
}

export interface AuthUser {
    id: string
    email: string
    full_name: string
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
