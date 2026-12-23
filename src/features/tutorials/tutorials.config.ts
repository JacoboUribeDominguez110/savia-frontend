export interface TutorialStep {
    title: string
    description: string
    icon?: string
    action?: string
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
                action: 'Ve a Movimientos → selecciona transacciones → "Crear salida"',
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
                action: 'Abre una salida y toca "Agregar transacciones"',
            },
        ],
    },
    transactions: {
        id: 'transactions',
        title: 'Cómo usar Movimientos',
        steps: [
            {
                title: 'Importa tu extracto bancario',
                description: 'Sube el extracto de Bancolombia en PDF. Savia detecta las transacciones automáticamente y sugiere el rango de fechas desde tu último registro importado — así no hay huecos ni duplicados.',
                icon: '📄',
                action: 'Toca el botón "Importar" arriba a la derecha',
            },
            {
                title: 'Categoriza tus gastos',
                description: 'Las transacciones sin categoría se agrupan por comercio. Asigna cada grupo a un presupuesto, deuda u objetivo. Las reglas de asociación se recuerdan para futuras importaciones.',
                icon: '🏷️',
                action: 'Toca una transacción sin categoría para asignarla',
            },
            {
                title: 'Analiza en qué gastas',
                description: 'Cambia al tab "Análisis" para ver el resumen por presupuesto del mes. Puedes navegar meses pasados, editar montos históricos y comparar tendencias entre períodos.',
                icon: '🔍',
                action: 'Toca el tab "Análisis" en la barra superior',
            },
            {
                title: 'Filtra y busca',
                description: 'Usa los filtros de fecha, presupuesto y tipo para acotar el listado. Los filtros persisten mientras navegas la app — ciérralos con la X para ver todo de nuevo.',
                icon: '🔎',
            },
        ],
    },
    budget: {
        id: 'budget',
        title: 'Cómo usar Presupuestos',
        steps: [
            {
                title: 'Gastos programados vs variables',
                description: 'Los programados son cuotas fijas mensuales (arriendo, Netflix, gym). Los variables son estimados del mes (mercado, transporte). Ambos forman tu presupuesto base.',
                icon: '📋',
                action: 'Toca "Agregar" en cualquiera de las dos secciones para empezar',
            },
            {
                title: 'Planifica la distribución del mes',
                description: 'En el tab "Planificar" puedes distribuir tus ingresos entre presupuestos antes de que lleguen las transacciones. Verás cuánto queda disponible a medida que asignas.',
                icon: '🗂️',
                action: 'Toca el tab "Planificar" arriba a la derecha',
            },
            {
                title: 'Real vs presupuestado',
                description: 'La comparativa muestra cuánto gastaste vs cuánto presupuestaste en cada rubro. Las barras en rojo indican que superaste el límite del mes.',
                icon: '⚖️',
            },
            {
                title: 'Historial de meses anteriores',
                description: 'Navega con las flechas para ver comparativas de meses pasados. El historial muestra el presupuesto que tenías ese mes — puedes editarlo si necesitas corregirlo.',
                icon: '📅',
                action: 'Toca la flecha izquierda para ver el mes anterior',
            },
        ],
    },
    debts: {
        id: 'debts',
        title: 'Cómo usar Deudas',
        steps: [
            {
                title: 'Deudas formales vs cobros',
                description: 'Las deudas formales tienen cuota mensual fija (crédito, préstamo bancario). Los cobros entre personas son informales: plata que le debes a alguien o que te deben a ti.',
                icon: '💳',
                action: 'Toca "+ Nueva deuda" o "+ Nuevo cobro" para registrar',
            },
            {
                title: 'Registra una deuda con cuota',
                description: 'Al crear una deuda formal indica el saldo total y la cuota mensual. Savia la incluirá automáticamente en tu presupuesto mensual y en el planificador.',
                icon: '📝',
                action: 'Toca el tab "Deudas" → "+ Nueva deuda"',
            },
            {
                title: 'Cobros pendientes',
                description: 'En el tab "Me deben / Presto" puedes registrar plata que prestaste o que pediste prestada. Cuando se pague, vincúlalo a una transacción real para cerrar el cobro.',
                icon: '🤝',
                action: 'Toca el tab "Me deben / Presto" para ver tus cobros',
            },
        ],
    },
    goals: {
        id: 'goals',
        title: 'Cómo usar Objetivos',
        steps: [
            {
                title: 'Crea un objetivo de ahorro',
                description: 'Define cuánto quieres ahorrar y para cuándo. Savia calcula el aporte mensual necesario y lo integra en tu planificador de presupuestos automáticamente.',
                icon: '🎯',
                action: 'Toca "+ Nuevo objetivo" en la columna que corresponda',
            },
            {
                title: 'Registra aportes reales',
                description: 'Al categorizar una transacción puedes asignarla a un objetivo. Así el progreso refleja lo que realmente apartaste ese mes, no solo lo planeado.',
                icon: '💰',
                action: 'Abre una transacción → asígnala a un objetivo en la vista secundaria',
            },
            {
                title: 'Ideas: sin presión de ahorro',
                description: 'Las ideas son compras futuras que quieres guardar sin comprometerte aún con un monto mensual. Cuando estés listo, conviértelas en objetivo real con un toque.',
                icon: '💡',
                action: 'Baja hasta la sección "Ideas" y toca "+ Nueva idea"',
            },
        ],
    },
    pockets: {
        id: 'pockets',
        title: 'Cómo usar Bolsillos',
        steps: [
            {
                title: '¿Qué es un bolsillo?',
                description: 'Un bolsillo agrupa presupuestos, deudas y objetivos bajo una misma etiqueta — por ejemplo "Universidad", "Inversión" o "Casa". Sirve para ver el impacto total de un proyecto en tus finanzas.',
                icon: '👛',
                action: 'Toca "+ Nuevo bolsillo" para crear el primero',
            },
            {
                title: 'Asigna tus gastos al bolsillo',
                description: 'Desde la pantalla de edición de un presupuesto, deuda u objetivo puedes asociarlo a un bolsillo. También puedes gestionarlo desde la sección "Sin asignar" al final de esta pantalla.',
                icon: '🗂️',
                action: 'Toca una card de bolsillo para ver y gestionar sus ítems',
            },
            {
                title: 'Resumen en el Dashboard',
                description: 'El widget de Bolsillos en el Dashboard te muestra el total comprometido por cada bolsillo de un vistazo. Úsalo para saber cuánto "pesa" cada proyecto en tu presupuesto.',
                icon: '📊',
            },
        ],
    },
}
