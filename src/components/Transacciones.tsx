import { CreditCard } from 'lucide-react'

const Transacciones = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-secondary-900 mb-2">Transacciones</h2>
        <p className="text-secondary-600">Historial de todas tus transacciones</p>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-8">
        <div className="text-center">
          <CreditCard size={48} className="mx-auto text-secondary-400 mb-4" />
          <p className="text-lg text-secondary-600">Próximamente: Lista de transacciones</p>
          <p className="text-sm text-secondary-500 mt-2">Aquí podrás ver y gestionar todas tus transacciones</p>
        </div>
      </div>
    </div>
  )
}

export default Transacciones