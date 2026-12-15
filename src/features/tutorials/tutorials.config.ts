export interface TutorialStep {
    title: string
    description: string
    icon?: string
}

export interface TutorialConfig {
    id: string
    title: string
    steps: TutorialStep[]
}

export const TUTORIALS: Record<string, TutorialConfig> = {
    events: {
        id: 'events',
        title: 'Cómo usar Salidas',
        steps: [
            {
                title: 'Agrupa gastos en una salida',
                description: 'Ve al módulo de Movimientos, selecciona las transacciones de un evento y pulsa "Crear salida". Ponle un nombre — la fecha se sugiere automáticamente desde las transacciones seleccionadas.',
                icon: '📍',
            },
            {
                title: 'Compara salidas similares',
                description: 'Abre una salida y verás si gastaste más o menos que la última vez que la repetiste. Útil para comparar cenas de cumpleaños, viajes habituales u otras salidas recurrentes.',
                icon: '📊',
            },
            {
                title: 'Agrega transacciones fácilmente',
                description: 'Dentro de una salida puedes agregar más transacciones al evento. El selector las ordena por cercanía a la fecha del evento para que encuentres rápido lo que buscas.',
                icon: '➕',
            },
        ],
    },
    transactions: {
        id: 'transactions',
        title: 'Cómo usar Movimientos',
        steps: [
            {
                title: 'Importa tu extracto bancario',
                description: 'Pulsa "Importar" y sube el extracto de Bancolombia en PDF. Savia detecta automáticamente las transacciones y sugiere el rango desde tu último registro importado.',
                icon: '📄',
            },
            {
                title: 'Categoriza tus gastos',
                description: 'Las transacciones sin categoría se agrupan por comercio. Asigna cada grupo a un presupuesto, deuda u objetivo. Las asignaciones se recuerdan para futuras importaciones.',
                icon: '🏷️',
            },
            {
                title: 'Analiza en qué gastas',
                description: 'Cambia a modo Análisis para ver el resumen por presupuesto. Puedes navegar entre meses pasados, editar los montos presupuestados históricos y comparar tendencias.',
                icon: '🔍',
            },
        ],
    },
    budget: {
        id: 'budget',
        title: 'Cómo usar Presupuestos',
        steps: [
            {
                title: 'Gastos programados vs variables',
                description: 'Los gastos programados son cuotas fijas mensuales (arriendo, Netflix). Los variables son estimados del mes (mercado, transporte). Ambos forman tu presupuesto mensual.',
                icon: '📋',
            },
            {
                title: 'Real vs presupuestado',
                description: 'La vista de comparativa muestra cuánto gastaste vs cuánto presupuestaste en cada rubro. Las barras en rojo indican que superaste el presupuesto.',
                icon: '⚖️',
            },
            {
                title: 'Historial de meses anteriores',
                description: 'Navega con las flechas para ver comparativas de meses pasados. Si editaste un presupuesto en el pasado, el historial muestra el valor que tenía ese mes, no el actual.',
                icon: '📅',
            },
        ],
    },
}
