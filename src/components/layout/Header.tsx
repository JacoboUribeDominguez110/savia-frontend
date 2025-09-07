import React from 'react'

import { DollarSign, PlusCircle } from 'lucide-react'

const Header = () => {
  return (
    <header className="bg-gradient-to-r from-primary-600 via-primary-500 to-accent-500 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
                <DollarSign size={28} className="text-secondary-900" />
              </div>
              <h1 className="text-secondary-900 text-xl font-bold tracking-tight">
                Finanzas Personales
              </h1>
            </div>
            <button className="bg-white/20 backdrop-blur-sm text-secondary-900 px-4 py-2 rounded-lg hover:bg-white/30 transition-all duration-200 flex items-center space-x-2">
              <PlusCircle size={16} />
              <span className="text-sm font-medium">Nueva Transacción</span>
            </button>
          </div>
        </div>
      </header>
  )
}

export default Header