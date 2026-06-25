export const ERROR_MESSAGES: Record<number, string> = {
    400: 'Datos inválidos. Verifica tu correo y contraseña.',
    401: 'Correo o contraseña incorrectos.',
    500: 'Error interno del servidor. Intenta de nuevo más tarde.',
}

export const parseHttpStatus = (error: unknown): number | null => {
    if (!(error instanceof Error)) return null
    const match = error.message.match(/^HTTP (\d+)/)
    return match ? Number(match[1]) : null
}
