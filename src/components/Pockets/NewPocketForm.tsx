import { useState } from "react"
import { useTranslation } from 'react-i18next'
import { POCKET_COLOR_CONFIG, type PocketColor } from "../../data/pockets"

const COLOR_LABEL_KEYS: Record<PocketColor, string> = {
  primary: 'pockets.form.colorGreen',
  accent: 'pockets.form.colorViolet',
  info: 'pockets.form.colorBlue',
  success: 'pockets.form.colorEmerald',
}

const AVAILABLE_COLORS: PocketColor[] = ['primary', 'accent', 'info', 'success']

const COLOR_CONFIG = POCKET_COLOR_CONFIG

interface NewPocketFormProps {
  onConfirm: (name: string, color: PocketColor) => void
  onCancel: () => void
}

const NewPocketForm = ({ onConfirm, onCancel }: NewPocketFormProps) => {
  const [name, setName] = useState('')
  const [color, setColor] = useState<PocketColor>('primary')
  const { t } = useTranslation()

  return (
    <div className="flex flex-col gap-5">
      <div>
        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-200 mb-1.5">{t('pockets.form.pocketName')}</label>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && name.trim()) onConfirm(name.trim(), color) }}
          placeholder={t('pockets.form.pocketNamePlaceholder')}
          className="w-full border border-secondary-200 dark:border-secondary-700 rounded-lg px-3 py-2.5 text-sm text-secondary-900 dark:text-white dark:bg-secondary-700 outline-none focus:ring-2 focus:ring-primary-300"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-200 mb-2">{t('pockets.form.color')}</label>
        <div className="flex gap-3">
          {AVAILABLE_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              title={t(COLOR_LABEL_KEYS[c])}
              className={`w-9 h-9 rounded-full ${COLOR_CONFIG[c].dot} transition-transform hover:scale-110 ${color === c ? 'ring-2 ring-offset-2 ring-secondary-400 scale-110' : ''}`}
            />
          ))}
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <button
          onClick={() => name.trim() && onConfirm(name.trim(), color)}
          disabled={!name.trim()}
          className="flex-1 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {t('pockets.form.createPocket')}
        </button>
        <button
          onClick={onCancel}
          className="flex-1 py-2.5 bg-secondary-100 dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200 rounded-lg text-sm font-medium hover:bg-secondary-200 dark:hover:bg-secondary-600 transition-colors"
        >
          {t('common.cancel')}
        </button>
      </div>
    </div>
  )
}

export default NewPocketForm;