import { fmtShort } from '../utils'

// ─── Slider ───────────────────────────────────────────────────────────────────

const Slider = ({
  label, sublabel, value, onChange, max, colorClass, displayFn, rightLabel,
}: {
  label: string; sublabel?: string; value: number; onChange: (v: number) => void
  max: number; colorClass: string; displayFn: (v: number) => string; rightLabel: string
}) => (
  <div>
    <div className="flex items-center justify-between mb-2">
      <div>
        <p className="text-sm font-medium text-secondary-800">{label}</p>
        {sublabel && <p className="text-xs text-secondary-400 mt-0.5">{sublabel}</p>}
      </div>
      <span className={`text-sm font-bold min-w-[3.5rem] text-center px-2.5 py-0.5 rounded-full transition-colors ${
        value > 0 ? 'bg-primary-100 text-primary-700' : 'bg-secondary-100 text-secondary-500'
      }`}>
        {displayFn(value)}
      </span>
    </div>
    <input
      type="range"
      min={0} max={max} step={1} value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className={`w-full ${colorClass}`}
    />
    <div className="flex justify-between text-xs text-secondary-400 mt-1">
      <span>0%</span>
      <span>{rightLabel}</span>
    </div>
  </div>
)

// ─── ScenarioSimulator ────────────────────────────────────────────────────────

export interface ScenarioSimulatorProps {
  baseIncome: number
  baseExpenses: number
  baseFree: number
  simIncome: number
  simExpenses: number
  simFree: number
  incomeBoost: number
  expenseCut: number
  isModified: boolean
  onIncomeBoostChange: (v: number) => void
  onExpenseCutChange: (v: number) => void
}

const ScenarioSimulator = ({
  baseIncome, baseExpenses, baseFree,
  simIncome, simExpenses, simFree,
  incomeBoost, expenseCut, isModified,
  onIncomeBoostChange, onExpenseCutChange,
}: ScenarioSimulatorProps) => (
  <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 shadow-sm p-6 flex flex-col gap-5">
    <div>
      <h2 className="text-base font-semibold text-secondary-900 dark:text-white">Simulador de escenarios</h2>
      <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">
        Ajusta los deslizadores para ver el impacto en tiempo real
      </p>
    </div>

    <Slider
      label="¿Qué pasa si aumento mis ingresos?"
      sublabel="Incremento porcentual sobre el ingreso actual"
      value={incomeBoost}
      onChange={onIncomeBoostChange}
      max={50}
      colorClass="slider-primary"
      displayFn={(v) => v === 0 ? '0%' : `+${v}%`}
      rightLabel="+50%"
    />

    <Slider
      label="¿Qué pasa si reduzco mis gastos?"
      sublabel="Reducción porcentual sobre los gastos actuales"
      value={expenseCut}
      onChange={onExpenseCutChange}
      max={50}
      colorClass="slider-accent"
      displayFn={(v) => v === 0 ? '0%' : `-${v}%`}
      rightLabel="-50%"
    />

    <div className="border-t border-secondary-100 pt-4">
      <p className="text-xs font-semibold text-secondary-500 uppercase tracking-wide mb-3">
        {isModified ? 'Resultado del escenario' : 'Situación base'}
      </p>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-primary-50 rounded-lg p-3">
          <p className="text-xs text-secondary-500 mb-0.5">Ingresos</p>
          <p className="text-sm font-bold text-primary-700">
            {fmtShort(isModified ? simIncome : baseIncome)}
          </p>
          {isModified && incomeBoost > 0 && (
            <p className="text-xs text-primary-500 mt-0.5">+{fmtShort(simIncome - baseIncome)}</p>
          )}
        </div>
        <div className="bg-accent-50 rounded-lg p-3">
          <p className="text-xs text-secondary-500 mb-0.5">Gastos</p>
          <p className="text-sm font-bold text-accent-700">
            {fmtShort(isModified ? simExpenses : baseExpenses)}
          </p>
          {isModified && expenseCut > 0 && (
            <p className="text-xs text-accent-500 mt-0.5">-{fmtShort(baseExpenses - simExpenses)}</p>
          )}
        </div>
        <div className={`rounded-lg p-3 ${
          isModified
            ? simFree >= baseFree ? 'bg-primary-50' : 'bg-amber-50'
            : 'bg-secondary-50'
        }`}>
          <p className="text-xs text-secondary-500 mb-0.5">Libre</p>
          <p className={`text-sm font-bold ${
            isModified
              ? simFree >= baseFree ? 'text-primary-700' : 'text-amber-700'
              : 'text-secondary-800'
          }`}>
            {fmtShort(isModified ? simFree : baseFree)}
          </p>
          {isModified && simFree > baseFree && (
            <p className="text-xs text-primary-500 mt-0.5">+{fmtShort(simFree - baseFree)}</p>
          )}
        </div>
      </div>
    </div>
  </div>
)

export default ScenarioSimulator
