import { useState } from 'react'
import { Target, AlertTriangle, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { useUserPreferences } from '../../profile/context/UserPreferencesContext'
import { monthsLabel } from '../utils'

interface GoalCalculatorProps {
  baseFree: number
  simFree: number
  isModified: boolean
}

const GoalCalculator = ({ baseFree, simFree, isModified }: GoalCalculatorProps) => {
  const { formatCurrency } = useUserPreferences()
  const navigate = useNavigate()
  const [goalAmount, setGoalAmount] = useState('')

  const goalNum = parseFloat(goalAmount) || 0
  const baseMonths = baseFree > 0 && goalNum > 0 ? Math.ceil(goalNum / baseFree) : 0
  const simMonths  = simFree > 0  && goalNum > 0 ? Math.ceil(goalNum / simFree)  : 0
  const monthsGained = baseMonths > 0 && simMonths > 0 ? baseMonths - simMonths : 0

  return (
    <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-6 flex flex-col gap-4">
      <div>
        <h2 className="text-base font-semibold text-secondary-900 dark:text-white">
          ¿Cuántos meses me faltan para alcanzar una meta?
        </h2>
        <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">Ingresa el monto de tu objetivo de ahorro</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-200 mb-1.5">
          Monto objetivo (COP)
        </label>
        <input
          type="number"
          min="0"
          placeholder="Ej. 10000000"
          value={goalAmount}
          onChange={(e) => setGoalAmount(e.target.value)}
          className="w-full border border-secondary-200 dark:border-secondary-700 rounded-lg px-3 py-2.5 text-sm text-secondary-900 dark:text-white bg-white dark:bg-secondary-700 outline-none focus:ring-2 focus:ring-primary-300"
        />
        {goalNum > 0 && (
          <p className="text-xs text-secondary-400 mt-1">{formatCurrency(goalNum)}</p>
        )}
      </div>

      {goalNum > 0 ? (
        <div className="flex flex-col gap-3">
          <button
            onClick={() => navigate('/goals')}
            className="flex items-center justify-center gap-2 w-full py-2.5 bg-primary-500 hover:bg-primary-600 text-white text-sm font-medium rounded-xl transition-colors"
          >
            <Target size={14} />
            Crear esta meta en Objetivos
            <ArrowRight size={14} />
          </button>
          <div className={`rounded-xl p-4 ${baseFree > 0 ? 'bg-secondary-50 dark:bg-secondary-700' : 'bg-amber-50 dark:bg-amber-900/20'}`}>
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs text-secondary-500 dark:text-secondary-400">Situación actual</p>
              {baseFree <= 0 && <AlertTriangle size={13} className="text-amber-500" />}
            </div>
            {baseFree > 0 ? (
              <>
                <p className="text-2xl font-bold text-secondary-900 dark:text-white">{monthsLabel(baseMonths)}</p>
                <p className="text-xs text-secondary-400 mt-0.5">
                  {formatCurrency(baseFree)} libres al mes
                </p>
              </>
            ) : (
              <p className="text-base font-semibold text-amber-700 dark:text-amber-400">Sin capacidad de ahorro</p>
            )}
          </div>

          {isModified && (
            <div className={`rounded-xl border p-4 ${
              simFree > baseFree
                ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800'
                : 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800'
            }`}>
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs text-secondary-500 dark:text-secondary-400">Con el escenario simulado</p>
                {monthsGained > 0 && (
                  <span className="text-xs font-bold text-primary-600 dark:text-primary-400 bg-primary-100 dark:bg-primary-900/30 px-2 py-0.5 rounded-full">
                    -{monthsGained} mes{monthsGained !== 1 ? 'es' : ''}
                  </span>
                )}
              </div>
              {simFree > 0 ? (
                <>
                  <p className={`text-2xl font-bold ${simFree > baseFree ? 'text-primary-700 dark:text-primary-400' : 'text-secondary-900 dark:text-white'}`}>
                    {monthsLabel(simMonths)}
                  </p>
                  <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">
                    {formatCurrency(simFree)} libres al mes
                  </p>
                </>
              ) : (
                <p className="text-base font-semibold text-amber-700 dark:text-amber-400">Sin capacidad de ahorro</p>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center py-8 border-2 border-dashed border-secondary-100 dark:border-secondary-700 rounded-xl">
          <div className="text-center">
            <Target size={28} className="text-secondary-300 dark:text-secondary-600 mx-auto mb-2" />
            <p className="text-sm text-secondary-400 dark:text-secondary-500">Ingresa un monto para calcular</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default GoalCalculator
