import { Wallet, Plus, ShoppingBag, HelpCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import Modal from '../shared/modal/Modal'
import NewPocketForm from './NewPocketForm'
import PocketCard from './PocketCard'
import UnassignedExpenses from './UnassignedExpenses'

import { usePockets } from '../../hooks/pockets/usePockets'
import { useUserPreferences } from '../../features/profile/context/UserPreferencesContext'
import { useTutorial } from '../../features/tutorials/useTutorial'
import TutorialModal from '../../features/tutorials/TutorialModal'

const Pockets = () => {
  const {
    pockets,
    isLoading,
    isModalOpen,
    totalAll,
    totalExpenses,
    userId,
    setIsModalOpen,
    handleCreatePocket,
    handleDeletePocket,
    handleRenamePocket,
    handleAddExpense,
    handleRemoveExpense,
    refetchPockets,
  } = usePockets()
  const { formatCurrency } = useUserPreferences()
  const { t } = useTranslation()
  const tutorial = useTutorial('pockets')

  return (
    <div className="flex flex-col gap-6">
      {tutorial.isOpen && tutorial.config && (
        <TutorialModal
          config={tutorial.config}
          step={tutorial.step}
          onNext={tutorial.next}
          onPrev={tutorial.prev}
          onClose={tutorial.close}
        />
      )}
      <div className="flex items-center justify-between">
        <div className="flex items-start gap-2">
          <div>
            <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">{t('pockets.title')}</h1>
            <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-0.5">{t('pockets.subtitle')}</p>
          </div>
          <button
            onClick={tutorial.open}
            className="p-1.5 text-secondary-300 dark:text-secondary-600 hover:text-primary-500 dark:hover:text-primary-400 transition-colors mt-1"
            title="Cómo usar Bolsillos"
          >
            <HelpCircle size={18} />
          </button>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm"
        >
          <Plus size={16} />
          {t('pockets.newPocket')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">{t('pockets.totalInPockets')}</p>
            <div className="bg-primary-100 dark:bg-primary-900/30 p-2 rounded-lg">
              <Wallet size={18} className="text-primary-600 dark:text-primary-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">{formatCurrency(totalAll)}</p>
        </div>

        <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">{t('pockets.activePockets')}</p>
            <div className="bg-accent-100 dark:bg-accent-900/30 p-2 rounded-lg">
              <Wallet size={18} className="text-accent-600 dark:text-accent-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-accent-600 dark:text-accent-400">{pockets.length}</p>
        </div>

        <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">{t('pockets.registeredExpenses')}</p>
            <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-lg">
              <ShoppingBag size={18} className="text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{totalExpenses}</p>
        </div>
      </div>

      {!isLoading && pockets.length === 0 && (
        <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-700 flex flex-col items-center justify-center py-20 text-center">
          <div className="bg-secondary-100 dark:bg-secondary-700 p-4 rounded-2xl mb-4">
            <Wallet size={36} className="text-secondary-400" />
          </div>
          <h3 className="text-lg font-medium text-secondary-700 dark:text-secondary-200 mb-1">{t('pockets.emptyTitle')}</h3>
          <p className="text-sm text-secondary-400 mb-5">{t('pockets.emptySubtitle')}</p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors"
          >
            <Plus size={15} />
            {t('pockets.createPocket')}
          </button>
        </div>
      )}

      {!isLoading && pockets.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {pockets.map((pocket) => (
            <PocketCard
              key={pocket.id}
              pocket={pocket}
              userId={userId}
              onDelete={handleDeletePocket}
              onRename={handleRenamePocket}
              onAddExpense={handleAddExpense}
              onRemoveExpense={handleRemoveExpense}
              onRefetchPockets={refetchPockets}
            />
          ))}
        </div>
      )}

      <UnassignedExpenses userId={userId} />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={t('pockets.newPocket')}>
        <NewPocketForm
          onConfirm={handleCreatePocket}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  )
}

export default Pockets
