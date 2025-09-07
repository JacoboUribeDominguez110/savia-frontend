import { Wallet } from 'lucide-react'

const Presupuesto = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-secondary-900 mb-2">Presupuesto</h2>
        <p className="text-secondary-600">Planifica y controla tus gastos</p>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-8">
        <div className="text-center">
          <Wallet size={48} className="mx-auto text-secondary-400 mb-4" />
          <p className="text-lg text-secondary-600">Próximamente: Gestión de presupuesto</p>
          <p className="text-sm text-secondary-500 mt-2">Aquí podrás crear y gestionar tu presupuesto mensual</p>
        </div>
      </div>
    </div>
  )
}

export default Presupuesto