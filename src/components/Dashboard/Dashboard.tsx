import { TrendingUp, Wallet, ArrowUpCircle, ArrowDownCircle, PlusCircle } from 'lucide-react'
import PaymentSchedule from './PaymentSchedule'

const Dashboard = () => {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-secondary-900 mb-2">Dashboard</h2>
        <p className="text-secondary-600">Resumen de tus finanzas personales</p>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-secondary-600 uppercase tracking-wide">Balance Total</h3>
            <div className="bg-primary-100 p-2 rounded-lg">
              <Wallet size={20} className="text-primary-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-primary-600 mb-1">$5,250.00</p>
          <p className="text-sm text-success flex items-center">
            <ArrowUpCircle size={14} className="mr-1" />
            +12% vs mes anterior
          </p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-secondary-600 uppercase tracking-wide">Ingresos del Mes</h3>
            <div className="bg-success/10 p-2 rounded-lg">
              <ArrowUpCircle size={20} className="text-success" />
            </div>
          </div>
          <p className="text-3xl font-bold text-success mb-1">+$3,200.00</p>
          <p className="text-sm text-success flex items-center">
            <ArrowUpCircle size={14} className="mr-1" />
            +8% vs mes anterior
          </p>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-secondary-600 uppercase tracking-wide">Gastos del Mes</h3>
            <div className="bg-error/10 p-2 rounded-lg">
              <ArrowDownCircle size={20} className="text-error" />
            </div>
          </div>
          <p className="text-3xl font-bold text-error mb-1">-$1,850.00</p>
          <p className="text-sm text-error flex items-center">
            <ArrowDownCircle size={14} className="mr-1" />
            +3% vs mes anterior
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-secondary-200 p-6">
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">Acciones Rápidas</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="flex flex-col items-center p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors duration-200">
            <PlusCircle className="text-primary-600 mb-2" size={24} />
            <span className="text-sm font-medium text-primary-600">Agregar Ingreso</span>
          </button>
          <button className="flex flex-col items-center p-4 bg-error/5 rounded-lg hover:bg-error/10 transition-colors duration-200">
            <ArrowDownCircle className="text-error mb-2" size={24} />
            <span className="text-sm font-medium text-error">Agregar Gasto</span>
          </button>
          <button className="flex flex-col items-center p-4 bg-accent/5 rounded-lg hover:bg-accent/10 transition-colors duration-200">
            <Wallet className="text-accent-600 mb-2" size={24} />
            <span className="text-sm font-medium text-accent-600">Ver Presupuesto</span>
          </button>
          <button className="flex flex-col items-center p-4 bg-info/5 rounded-lg hover:bg-info/10 transition-colors duration-200">
            <TrendingUp className="text-info mb-2" size={24} />
            <span className="text-sm font-medium text-info">Ver Reportes</span>
          </button>
        </div>
      </div>

      {/* Payment Schedule */}
      <PaymentSchedule />
    </div>
  )
}

export default Dashboard