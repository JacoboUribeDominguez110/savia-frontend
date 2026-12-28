import { useState, useMemo } from 'react'
import { useSelector } from 'react-redux'
import type { RootState } from '../../store'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  useDroppable,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  GripVertical, Plus, Edit2, Trash2, Target, Clock, Compass,
  LayoutGrid, Columns, TrendingUp, TrendingDown, Minus, CheckCircle2, Power, Shield, ArrowRight, Archive, RotateCcw, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Lightbulb, X, HelpCircle, Filter,
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts'

import Modal from '../shared/modal/Modal'
import MonthPicker from '../shared/MonthPicker'
import { useUserPreferences } from '../../features/profile/context/UserPreferencesContext'
import { useGoals } from '../../features/goals/hooks/useGoals'
import type { Goal } from '../../features/goals/hooks/useGoals'
import { useGoalCategories } from '../../features/goals/hooks/useGoalCategories'
import type { GoalTerm } from '../../features/goals/api/goals.api'
import GoalHistoryView from './GoalHistoryView'
import { useTutorial } from '../../features/tutorials/useTutorial'
import TutorialModal from '../../features/tutorials/TutorialModal'

// ─── Types ────────────────────────────────────────────────────────────────────

type Term = 'short' | 'medium' | 'long'
type GoalStatus = 'completed' | 'ahead' | 'on-track' | 'behind' | 'no-data'
type ViewMode = 'kanban' | 'cards'

// ─── Config ───────────────────────────────────────────────────────────────────

const TERMS: Term[] = ['short', 'medium', 'long']

const TERM_CONFIG: Record<Term, {
  label: string
  sublabel: string
  headerBg: string
  border: string
  text: string
  iconBg: string
  iconText: string
  badge: string
  selectedClass: string
  addHover: string
}> = {
  short: {
    label: 'goals.shortTerm',
    sublabel: 'goals.shortTermSub',
    headerBg: 'bg-primary-50 dark:bg-primary-900/20',
    border: 'border-primary-200 dark:border-primary-800',
    text: 'text-primary-600',
    iconBg: 'bg-primary-100 dark:bg-primary-900/30',
    iconText: 'text-primary-600',
    badge: 'bg-primary-100 dark:bg-primary-900/30 text-primary-700',
    selectedClass: 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 border-primary-300',
    addHover: 'hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20',
  },
  medium: {
    label: 'goals.mediumTerm',
    sublabel: 'goals.mediumTermSub',
    headerBg: 'bg-accent-50 dark:bg-accent-900/20',
    border: 'border-accent-200 dark:border-accent-800',
    text: 'text-accent-600',
    iconBg: 'bg-accent-100 dark:bg-accent-900/30',
    iconText: 'text-accent-600',
    badge: 'bg-accent-100 dark:bg-accent-900/30 text-accent-700',
    selectedClass: 'bg-accent-100 dark:bg-accent-900/30 text-accent-700 border-accent-300',
    addHover: 'hover:border-accent-400 hover:text-accent-600 hover:bg-accent-50 dark:hover:bg-accent-900/20',
  },
  long: {
    label: 'goals.longTerm',
    sublabel: 'goals.longTermSub',
    headerBg: 'bg-blue-50 dark:bg-blue-900/20',
    border: 'border-blue-200 dark:border-blue-800',
    text: 'text-blue-600',
    iconBg: 'bg-blue-100 dark:bg-blue-900/30',
    iconText: 'text-blue-600',
    badge: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700',
    selectedClass: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 border-blue-300',
    addHover: 'hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20',
  },
}

const TERM_ICONS: Record<Term, typeof Target> = {
  short: Target,
  medium: Clock,
  long: Compass,
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatDate = (dateStr: string): string => {
  const [year, month] = dateStr.split('-').map(Number)
  return new Date(year, month - 1).toLocaleDateString('es-CO', { month: 'short', year: 'numeric' })
}

const formatShort = (value: number): string => {
  if (value >= 1_000_000) {
    const m = value / 1_000_000
    return `$${Number.isInteger(m) ? m : m.toFixed(1)}M`
  }
  if (value >= 1_000) return `$${Math.round(value / 1_000)}K`
  return `$${value}`
}

const getProjectedDate = (goal: Goal): string | null => {
  if (!goal.amount || !goal.monthlySavings || goal.monthlySavings <= 0) return null
  const current = goal.currentAmount ?? 0
  if (current >= goal.amount) return null
  const monthsLeft = (goal.amount - current) / goal.monthlySavings
  const projected = new Date()
  projected.setMonth(projected.getMonth() + Math.max(0, Math.ceil(monthsLeft) - 1))
  const y = projected.getFullYear()
  const m = String(projected.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

const getGoalStatus = (goal: Goal): GoalStatus => {
  if (!goal.amount) return 'no-data'
  const current = goal.currentAmount ?? 0
  if (current >= goal.amount) return 'completed'
  if (!goal.targetDate || !goal.monthlySavings) return 'no-data'

  const now = new Date()
  const [ty, tm] = goal.targetDate.split('-').map(Number)
  const target = new Date(ty, tm - 1)
  if (target <= now) return 'behind'

  const monthsToTarget = (target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24 * 30.44)
  const monthsNeeded = (goal.amount - current) / goal.monthlySavings

  if (monthsNeeded <= monthsToTarget * 0.9) return 'ahead'
  if (monthsNeeded <= monthsToTarget * 1.1) return 'on-track'
  return 'behind'
}

const STATUS_CONFIG: Record<GoalStatus, { label: string; icon: typeof TrendingUp; badge: string }> = {
  completed:  { label: 'goals.statusCompleted', icon: CheckCircle2,  badge: 'bg-primary-100 text-primary-700' },
  ahead:      { label: 'goals.statusAhead',     icon: TrendingUp,    badge: 'bg-primary-100 text-primary-700' },
  'on-track': { label: 'goals.statusOnTrack',   icon: Minus,         badge: 'bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-400' },
  behind:     { label: 'goals.statusBehind',    icon: TrendingDown,  badge: 'bg-amber-100 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400' },
  'no-data':  { label: '',                      icon: Minus,         badge: '' },
}

// ─── Chart data generator ─────────────────────────────────────────────────────

type ChartPoint = {
  month: string
  ideal?: number
  real?: number
  projection?: number
}

const toFirstOfMonth = (d: Date) => {
  const r = new Date(d)
  r.setDate(1)
  r.setHours(0, 0, 0, 0)
  return r
}

const generateChartData = (goal: Goal): { data: ChartPoint[]; todayLabel: string; targetLabel: string; projectedLabel: string } => {
  const { amount, currentAmount = 0, monthlySavings, targetDate: targetDateStr } = goal
  if (!amount || !targetDateStr) return { data: [], todayLabel: '', targetLabel: '', projectedLabel: '' }

  const today = toFirstOfMonth(new Date())

  const monthsSaved = monthlySavings && monthlySavings > 0 ? currentAmount / monthlySavings : 0
  const startDate = toFirstOfMonth(new Date(today))
  startDate.setMonth(startDate.getMonth() - Math.round(monthsSaved))

  const [ty, tm] = targetDateStr.split('-').map(Number)
  const targetDate = new Date(ty, tm - 1, 1)

  const monthsLeft =
    monthlySavings && monthlySavings > 0 && currentAmount < amount
      ? Math.max(0, Math.ceil((amount - currentAmount) / monthlySavings) - 1)
      : 0
  const projectedDate = toFirstOfMonth(new Date(today))
  projectedDate.setMonth(projectedDate.getMonth() + monthsLeft)

  const endDate = projectedDate > targetDate ? new Date(projectedDate) : new Date(targetDate)
  endDate.setMonth(endDate.getMonth() + 2)

  const idealTotalMs = targetDate.getTime() - startDate.getTime()
  const realTotalMs = today.getTime() - startDate.getTime()
  const projTotalMs = projectedDate.getTime() - today.getTime()

  const labelOf = (d: Date) =>
    d.toLocaleDateString('es-CO', { month: 'short', year: '2-digit' })

  const data: ChartPoint[] = []
  const cur = new Date(startDate)

  while (cur <= endDate) {
    const t = cur.getTime()
    const sinceStart = t - startDate.getTime()
    const sinceToday = t - today.getTime()

    const point: ChartPoint = { month: labelOf(cur) }

    if (idealTotalMs > 0) {
      const r = Math.max(0, Math.min(1, sinceStart / idealTotalMs))
      point.ideal = Math.round(r * amount)
    }

    if (t <= today.getTime()) {
      point.real = realTotalMs > 0
        ? Math.round(Math.max(0, Math.min(1, sinceStart / realTotalMs)) * currentAmount)
        : currentAmount
    }

    if (t >= today.getTime()) {
      point.projection = projTotalMs > 0
        ? Math.round(currentAmount + Math.max(0, Math.min(1, sinceToday / projTotalMs)) * (amount - currentAmount))
        : amount
    }

    data.push(point)
    cur.setMonth(cur.getMonth() + 1)
  }

  return {
    data,
    todayLabel: labelOf(today),
    targetLabel: labelOf(targetDate),
    projectedLabel: labelOf(projectedDate),
  }
}

// ─── Projection chart ─────────────────────────────────────────────────────────

type TooltipEntry = { dataKey: string; color: string; name: string; value: number }

const ChartTooltip = ({ active, payload, label }: { active?: boolean; payload?: TooltipEntry[]; label?: string }) => {
  const { formatCurrency } = useUserPreferences()
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 rounded-lg shadow-lg px-3 py-2.5 text-xs">
      <p className="font-semibold text-secondary-700 dark:text-secondary-200 mb-1.5">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} style={{ color: entry.color }} className="leading-5">
          {entry.name}: {formatCurrency(entry.value ?? 0)}
        </p>
      ))}
    </div>
  )
}

const ProjectionChart = ({ goal }: { goal: Goal }) => {
  const { t } = useTranslation()
  const { data, todayLabel, targetLabel, projectedLabel } = generateChartData(goal)
  if (!data.length) return null

  const status = getGoalStatus(goal)
  const isAhead = status === 'ahead' || status === 'completed'

  return (
    <div>
      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-secondary-500 mb-3">
        <span className="flex items-center gap-1.5">
          <svg width="20" height="2"><line x1="0" y1="1" x2="20" y2="1" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4,3" /></svg>
          {t('goals.chartIdeal')}
        </span>
        <span className="flex items-center gap-1.5">
          <svg width="20" height="2"><line x1="0" y1="1" x2="20" y2="1" stroke="#22c55e" strokeWidth="2.5" /></svg>
          {t('goals.chartReal')}
        </span>
        <span className="flex items-center gap-1.5">
          <svg width="20" height="2"><line x1="0" y1="1" x2="20" y2="1" stroke="#d946ef" strokeWidth="2" strokeDasharray="4,3" /></svg>
          {t('goals.chartProjection')}
        </span>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 8, right: 12, left: 10, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 10, fill: '#94a3b8' }}
            tickLine={false}
            axisLine={{ stroke: '#e2e8f0' }}
            interval="preserveStartEnd"
          />
          <YAxis
            tickFormatter={formatShort}
            tick={{ fontSize: 10, fill: '#94a3b8' }}
            tickLine={false}
            axisLine={false}
            width={44}
          />
          <Tooltip content={<ChartTooltip />} />

          {/* Today reference */}
          <ReferenceLine
            x={todayLabel}
            stroke="#94a3b8"
            strokeDasharray="4 3"
            label={{ value: t('goals.chartToday'), position: 'top', fontSize: 9, fill: '#94a3b8' }}
          />
          {/* Target date reference */}
          <ReferenceLine
            x={targetLabel}
            stroke={isAhead ? '#22c55e' : '#f59e0b'}
            strokeDasharray="4 3"
            label={{ value: t('goals.chartTarget'), position: 'top', fontSize: 9, fill: isAhead ? '#22c55e' : '#f59e0b' }}
          />
          {/* Projected date reference (only if different from target) */}
          {projectedLabel !== targetLabel && (
            <ReferenceLine
              x={projectedLabel}
              stroke="#d946ef"
              strokeDasharray="4 3"
              label={{ value: t('goals.chartProjection'), position: 'top', fontSize: 9, fill: '#d946ef' }}
            />
          )}

          <Line
            type="linear"
            dataKey="ideal"
            name={t('goals.chartIdeal')}
            stroke="#94a3b8"
            strokeWidth={1.5}
            strokeDasharray="6 4"
            dot={false}
            connectNulls
          />
          <Line
            type="linear"
            dataKey="real"
            name={t('goals.chartReal')}
            stroke="#22c55e"
            strokeWidth={2.5}
            dot={false}
            connectNulls
          />
          <Line
            type="linear"
            dataKey="projection"
            name={t('goals.chartProjection')}
            stroke="#d946ef"
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={false}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

// ─── Goal detail modal ────────────────────────────────────────────────────────

const GoalDetailModal = ({
  goal, term, onClose, onEdit,
}: { goal: Goal; term: Term; onClose: () => void; onEdit: () => void }) => {
  const { t } = useTranslation()
  const { formatCurrency } = useUserPreferences()
  const cfg = TERM_CONFIG[term]
  const TermIcon = TERM_ICONS[term]
  const status = getGoalStatus(goal)
  const projected = getProjectedDate(goal)
  const statusCfg = STATUS_CONFIG[status]
  const StatusIcon = statusCfg.icon

  const current = goal.currentAmount ?? 0
  const pct = goal.amount ? Math.min(Math.round((current / goal.amount) * 100), 100) : null
  const hasChart = !!(goal.amount && goal.targetDate && goal.monthlySavings)

  return (
    <Modal isOpen onClose={onClose} title={goal.title} size="lg">
      <div className="flex flex-col gap-5">
        {/* Term + status badges + description */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            {goal.description && (
              <p className="text-sm text-secondary-500 dark:text-secondary-400">{goal.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${cfg.badge}`}>
              <TermIcon size={11} />
              {t(cfg.label)}
            </span>
            {status !== 'no-data' && (
              <span className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${statusCfg.badge}`}>
                <StatusIcon size={11} />
                {t(statusCfg.label)}
              </span>
            )}
          </div>
        </div>

        {/* Stats row */}
        {goal.amount && (
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-secondary-50 dark:bg-secondary-700 rounded-xl p-3 text-center">
              <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-1">{t('goals.saved')}</p>
              <p className={`text-base font-bold ${cfg.text}`}>{formatCurrency(current)}</p>
            </div>
            <div className="bg-secondary-50 dark:bg-secondary-700 rounded-xl p-3 text-center">
              <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-1">{t('goals.objective')}</p>
              <p className="text-base font-bold text-secondary-900 dark:text-white">{formatCurrency(goal.amount)}</p>
            </div>
            <div className="bg-secondary-50 dark:bg-secondary-700 rounded-xl p-3 text-center">
              <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-1">{t('goals.progress')}</p>
              <p className={`text-base font-bold ${cfg.text}`}>{pct !== null ? `${pct}%` : '—'}</p>
            </div>
          </div>
        )}

        {/* Progress bar */}
        {pct !== null && (
          <div>
            <div className="w-full bg-secondary-100 dark:bg-secondary-700 rounded-full h-2.5 overflow-hidden">
              <div
                className="h-2.5 rounded-full bg-gradient-to-r from-primary-400 to-accent-500 transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="flex justify-between mt-1.5 text-xs text-secondary-400">
              <span>{t('goals.percentComplete', { pct })}</span>
              {goal.amount && <span>{t('goals.remaining', { amount: formatCurrency(goal.amount - current) })}</span>}
            </div>
          </div>
        )}

        {/* Projection chart */}
        {hasChart && (
          <div className="border border-secondary-100 dark:border-secondary-700 rounded-xl p-4">
            <p className="text-sm font-semibold text-secondary-700 dark:text-secondary-200 mb-3">{t('goals.savingsProjection')}</p>
            <ProjectionChart goal={goal} />
          </div>
        )}

        {/* Dates + monthly savings */}
        <div className="grid grid-cols-2 gap-3">
          {goal.targetDate && (
            <div className="bg-secondary-50 dark:bg-secondary-700 rounded-xl p-3">
              <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-1">{t('goals.targetDate')}</p>
              <p className="text-sm font-semibold text-secondary-800 dark:text-white">{formatDate(goal.targetDate)}</p>
            </div>
          )}
          {projected && (
            <div className="bg-secondary-50 dark:bg-secondary-700 rounded-xl p-3">
              <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-1">{t('goals.currentProjection')}</p>
              <p className={`text-sm font-semibold ${getGoalStatus(goal) === 'ahead' ? 'text-primary-600' : getGoalStatus(goal) === 'behind' ? 'text-amber-600' : 'text-secondary-800 dark:text-white'}`}>
                {formatDate(projected)}
              </p>
            </div>
          )}
          {goal.monthlySavings && (
            <div className="bg-secondary-50 dark:bg-secondary-700 rounded-xl p-3">
              <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-1">{t('goals.monthlyContribution')}</p>
              <p className="text-sm font-semibold text-secondary-800 dark:text-white">{formatCurrency(goal.monthlySavings)}</p>
            </div>
          )}
          {goal.amount && (
            <div className="bg-secondary-50 dark:bg-secondary-700 rounded-xl p-3">
              <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-1">{t('goals.missing')}</p>
              <p className="text-sm font-semibold text-secondary-800 dark:text-white">
                {formatCurrency(Math.max(0, goal.amount - current))}
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-1 border-t border-secondary-100 dark:border-secondary-700">
          <button
            onClick={onEdit}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-secondary-100 dark:bg-secondary-700 text-secondary-700 dark:text-secondary-200 rounded-lg text-sm font-medium hover:bg-secondary-200 dark:hover:bg-secondary-600 transition-colors"
          >
            <Edit2 size={14} />
            {t('goals.editGoal')}
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors"
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    </Modal>
  )
}

// ─── GoalCard (sortable, kanban) ──────────────────────────────────────────────

interface GoalCardProps {
  goal: Goal
  term: Term
  isNew?: boolean
  onEdit: () => void
  onDelete: () => void
  onToggle: () => void
  onArchive: () => void
  onMarkEmergencyFund: () => void
}

const GoalCard = ({ goal, term, isNew, onEdit, onDelete, onToggle, onArchive, onMarkEmergencyFund }: GoalCardProps) => {
  const { t } = useTranslation()
  const { formatCurrency } = useUserPreferences()
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: goal.id })
  const cfg = TERM_CONFIG[term]
  const style = { transform: CSS.Transform.toString(transform), transition }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className={`group bg-white dark:bg-secondary-800 border ${cfg.border} rounded-xl p-4 shadow-sm transition-all ${
        isDragging ? 'opacity-30 shadow-lg scale-95' : goal.isActive ? 'hover:shadow-md' : 'opacity-50 grayscale'
      }`}
    >
      <div className="flex items-start gap-2.5">
        <div
          {...listeners}
          className="mt-0.5 p-0.5 rounded text-secondary-300 hover:text-secondary-500 cursor-grab active:cursor-grabbing shrink-0 touch-none"
        >
          <GripVertical size={15} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <p className="text-sm font-semibold text-secondary-900 dark:text-white leading-snug">{goal.title}</p>
            {isNew && <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 animate-pulse">nuevo</span>}
          </div>
          {goal.description && (
            <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1 leading-snug">{goal.description}</p>
          )}
          {goal.amount !== undefined && (
            <span className={`inline-block mt-2 text-xs font-semibold px-2 py-0.5 rounded-full ${cfg.badge}`}>
              {formatCurrency(goal.amount)}
            </span>
          )}
        </div>
        <div className={`flex gap-0.5 shrink-0 transition-opacity ${goal.isActive ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'}`}>
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onMarkEmergencyFund}
            title={goal.isEmergencyFund ? t('goals.emergencyFund') : t('goals.markAsEmergencyFund')}
            className={`p-1.5 rounded-lg transition-colors ${
              goal.isEmergencyFund
                ? 'text-teal-600 bg-teal-50 dark:bg-teal-900/20'
                : 'text-secondary-400 hover:text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20'
            }`}
          >
            <Shield size={13} />
          </button>
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onToggle}
            title={goal.isActive ? t('goals.deactivate') : t('goals.activate')}
            className={`p-1.5 rounded-lg transition-colors ${
              goal.isActive
                ? 'text-secondary-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20'
                : 'text-amber-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20'
            }`}
          >
            <Power size={13} />
          </button>
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onEdit}
            className="p-1.5 rounded-lg text-secondary-400 hover:text-secondary-700 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
          >
            <Edit2 size={13} />
          </button>
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onArchive}
            title="Archivar objetivo"
            className="p-1.5 rounded-lg text-secondary-400 hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors"
          >
            <Archive size={13} />
          </button>
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onDelete}
            className="p-1.5 rounded-lg text-secondary-400 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
      {goal.isEmergencyFund && (
        <div className="mt-2 ml-6">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
            <Shield size={10} />
            {t('goals.emergencyFund')}
          </span>
        </div>
      )}
    </div>
  )
}

// ─── GoalCardOverlay ──────────────────────────────────────────────────────────

const GoalCardOverlay = ({ goal, term }: { goal: Goal; term: Term }) => {
  const cfg = TERM_CONFIG[term]
  const { formatCurrency } = useUserPreferences()
  return (
    <div className={`bg-white dark:bg-secondary-800 border-2 ${cfg.border} rounded-xl p-4 shadow-2xl rotate-1 cursor-grabbing`}>
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5 p-0.5 text-secondary-400 shrink-0">
          <GripVertical size={15} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-secondary-900 dark:text-white">{goal.title}</p>
          {goal.description && (
            <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1">{goal.description}</p>
          )}
          {goal.amount !== undefined && (
            <span className={`inline-block mt-2 text-xs font-semibold px-2 py-0.5 rounded-full ${cfg.badge}`}>
              {formatCurrency(goal.amount)}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── GoalProgressCard (cards view) ───────────────────────────────────────────

const GoalProgressCard = ({
  goal, term, isNew, onEdit, onDelete, onToggle, onClick, onArchive, onMarkEmergencyFund,
}: { goal: Goal; term: Term; isNew?: boolean; onEdit: () => void; onDelete: () => void; onToggle: () => void; onClick: () => void; onArchive: () => void; onMarkEmergencyFund: () => void }) => {
  const { t } = useTranslation()
  const { formatCurrency } = useUserPreferences()
  const navigate = useNavigate()
  const cfg = TERM_CONFIG[term]
  const TermIcon = TERM_ICONS[term]
  const status = getGoalStatus(goal)
  const projected = getProjectedDate(goal)

  const hasProgress = goal.amount !== undefined && goal.currentAmount !== undefined
  const pct = hasProgress
    ? Math.min(Math.round(((goal.currentAmount ?? 0) / goal.amount!) * 100), 100)
    : null

  const statusCfg = STATUS_CONFIG[status]
  const StatusIcon = statusCfg.icon

  return (
    <div
      onClick={onClick}
      className={`group bg-white dark:bg-secondary-800 rounded-xl border ${cfg.border} shadow-sm hover:shadow-md transition-all flex flex-col cursor-pointer ${!goal.isActive ? 'opacity-50 grayscale' : ''}`}
    >
      {/* Header */}
      <div className={`${cfg.headerBg} px-4 pt-4 pb-3 rounded-t-xl border-b ${cfg.border}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className={`p-2 rounded-lg ${cfg.iconBg} shrink-0`}>
              <TermIcon size={15} className={cfg.iconText} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
              <p className="text-sm font-semibold text-secondary-900 dark:text-white leading-snug">{goal.title}</p>
              {isNew && <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 animate-pulse">nuevo</span>}
            </div>
              {goal.description && (
                <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5 leading-snug">{goal.description}</p>
              )}
            </div>
          </div>
          <div className={`flex items-center gap-0.5 shrink-0 transition-opacity ${goal.isActive ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'}`}>
            <button
              onClick={(e) => { e.stopPropagation(); onMarkEmergencyFund() }}
              title={goal.isEmergencyFund ? t('goals.emergencyFund') : t('goals.markAsEmergencyFund')}
              className={`p-1.5 rounded-lg transition-colors ${
                goal.isEmergencyFund
                  ? 'text-teal-600 bg-teal-50 dark:bg-teal-900/20'
                  : 'text-secondary-400 hover:text-teal-600 hover:bg-white/60 dark:hover:bg-secondary-700'
              }`}
            >
              <Shield size={13} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onToggle() }}
              title={goal.isActive ? t('goals.deactivate') : t('goals.activate')}
              className={`p-1.5 rounded-lg transition-colors ${
                goal.isActive
                  ? 'text-secondary-400 hover:text-amber-600 hover:bg-white/60 dark:hover:bg-secondary-700'
                  : 'text-amber-500 hover:text-primary-600 hover:bg-white/60 dark:hover:bg-secondary-700'
              }`}
            >
              <Power size={13} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onEdit() }}
              className="p-1.5 rounded-lg text-secondary-400 hover:text-secondary-700 hover:bg-white/60 dark:hover:bg-secondary-700 transition-colors"
            >
              <Edit2 size={13} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onArchive() }}
              title="Archivar objetivo"
              className="p-1.5 rounded-lg text-secondary-400 hover:text-orange-600 hover:bg-orange-50/80 dark:hover:bg-orange-900/20 transition-colors"
            >
              <Archive size={13} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete() }}
              className="p-1.5 rounded-lg text-secondary-400 hover:text-red-600 hover:bg-white/60 transition-colors"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-col gap-3 p-4 flex-1">
        {hasProgress ? (
          <div>
            <div className="flex items-end justify-between mb-1.5">
              <p className={`text-lg font-bold ${cfg.text}`}>
                {formatCurrency(goal.currentAmount!)}
              </p>
              <p className="text-xs text-secondary-400">{t('goals.ofAmount', { amount: formatCurrency(goal.amount!) })}</p>
            </div>
            <div className="w-full bg-secondary-100 dark:bg-secondary-700 rounded-full h-2 overflow-hidden">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-primary-400 to-accent-500 transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="flex justify-between mt-1.5">
              <span className="text-xs font-medium text-secondary-600 dark:text-secondary-300">{t('goals.percentComplete', { pct })}</span>
              <span className="text-xs text-secondary-400">
                {t('goals.remaining', { amount: formatCurrency(goal.amount! - goal.currentAmount!) })}
              </span>
            </div>
          </div>
        ) : goal.amount ? (
          <div>
            <p className="text-xs text-secondary-500 dark:text-secondary-400 mb-1">{t('goals.objective')}</p>
            <p className={`text-lg font-bold ${cfg.text}`}>{formatCurrency(goal.amount)}</p>
            <p className="text-xs text-secondary-400 mt-1">{t('goals.noProgress')}</p>
          </div>
        ) : (
          <p className="text-xs text-secondary-400 italic">{t('goals.noAmountOrProgress')}</p>
        )}

        {/* Dates + status */}
        {(goal.targetDate || status !== 'no-data') && (
          <div className="flex items-end justify-between pt-2 border-t border-secondary-100 dark:border-secondary-700 gap-2">
            <div className="min-w-0">
              {goal.targetDate && (
                <p className="text-xs text-secondary-500 dark:text-secondary-400">
                  {t('goals.targetLabel')} <span className="font-medium text-secondary-700 dark:text-secondary-200">{formatDate(goal.targetDate)}</span>
                </p>
              )}
              {projected && (
                <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">
                  {t('goals.projectionLabel')} <span className="font-medium text-secondary-700 dark:text-secondary-200">{formatDate(projected)}</span>
                </p>
              )}
            </div>
            {status !== 'no-data' && (
              <span className={`shrink-0 flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${statusCfg.badge}`}>
                <StatusIcon size={11} />
                {t(statusCfg.label)}
              </span>
            )}
          </div>
        )}

        {/* Deep link to transactions filtered by this goal */}
        <button
          onClick={(e) => { e.stopPropagation(); navigate(`/transactions?goal_id=${goal.id}`) }}
          className="flex items-center gap-1 self-start text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
        >
          Ver aportes
          <ArrowRight size={11} />
        </button>
      </div>
    </div>
  )
}

// ─── GoalColumn (kanban) ──────────────────────────────────────────────────────

interface GoalColumnProps {
  term: Term
  goals: Goal[]
  isOver: boolean
  newGoalId?: string | null
  onAdd: () => void
  onEdit: (goal: Goal) => void
  onDelete: (id: string) => void
  onToggle: (id: string) => void
  onArchive: (id: string) => void
  onDetail: (goal: Goal) => void
  onMarkEmergencyFund: (id: string) => void
}

const GoalColumn = ({ term, goals, isOver, newGoalId, onAdd, onEdit, onDelete, onToggle, onArchive, onDetail: _onDetail, onMarkEmergencyFund }: GoalColumnProps) => {
  const { t } = useTranslation()
  const { formatCurrency } = useUserPreferences()
  const cfg = TERM_CONFIG[term]
  const goalIds = goals.map((g) => g.id)
  const activeGoals = goals.filter(g => g.isActive)
  const total = activeGoals.reduce((sum, g) => sum + (g.amount ?? 0), 0)
  const TermIcon = TERM_ICONS[term]
  const { setNodeRef } = useDroppable({ id: term })

  return (
    <div className={`flex flex-col bg-white dark:bg-secondary-800 rounded-xl shadow-sm border ${cfg.border} overflow-hidden`}>
      <div className={`${cfg.headerBg} px-4 py-4 border-b ${cfg.border}`}>
        <div className="flex items-center gap-2.5 mb-3">
          <div className={`p-2 rounded-lg ${cfg.iconBg}`}>
            <TermIcon size={17} className={cfg.iconText} />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-sm font-semibold text-secondary-900 dark:text-white">{t(cfg.label)}</h2>
            <p className="text-xs text-secondary-500 dark:text-secondary-400">{t(cfg.sublabel)}</p>
          </div>
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cfg.badge}`}>{activeGoals.length}</span>
        </div>
        {total > 0 && (
          <p className={`text-xl font-bold ${cfg.text}`}>{formatCurrency(total)}</p>
        )}
      </div>

      <div
        ref={setNodeRef}
        className={`flex-1 p-3 flex flex-col gap-2 min-h-36 transition-colors duration-150 ${isOver ? 'bg-secondary-50 dark:bg-secondary-700' : ''}`}
      >
        <SortableContext items={goalIds} strategy={verticalListSortingStrategy}>
          {goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              term={term}
              isNew={goal.id === newGoalId}
              onEdit={() => onEdit(goal)}
              onDelete={() => onDelete(goal.id)}
              onToggle={() => onToggle(goal.id)}
              onArchive={() => onArchive(goal.id)}
              onMarkEmergencyFund={() => onMarkEmergencyFund(goal.id)}
            />
          ))}
        </SortableContext>
        {goals.length === 0 && (
          <div className="flex-1 flex items-center justify-center py-6 rounded-lg border-2 border-dashed border-secondary-100 dark:border-secondary-700">
            <p className="text-xs text-secondary-400">{t('goals.dragHere')}</p>
          </div>
        )}
      </div>

      <div className="px-3 pb-3">
        <button
          onClick={onAdd}
          className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-secondary-500 border border-dashed border-secondary-300 transition-colors ${cfg.addHover}`}
        >
          <Plus size={13} />
          {t('goals.addGoal')}
        </button>
      </div>
    </div>
  )
}

// ─── GoalForm ─────────────────────────────────────────────────────────────────

interface GoalFormProps {
  initialData?: Goal
  initialTerm: Term
  defaultStartMonth?: string
  onConfirm: (data: Omit<Goal, 'id'>, term: Term) => void
  onCancel: () => void
}

const GoalForm = ({ initialData, initialTerm, defaultStartMonth, onConfirm, onCancel }: GoalFormProps) => {
  const { t } = useTranslation()
  const [title, setTitle] = useState(initialData?.title ?? '')
  const [description, setDescription] = useState(initialData?.description ?? '')
  const [amount, setAmount] = useState(initialData?.amount?.toString() ?? '')
  const [monthlySavings, setMonthlySavings] = useState(initialData?.monthlySavings?.toString() ?? '')
  const [targetDate, setTargetDate] = useState(initialData?.targetDate ?? '')
  const [startMonth, setStartMonth] = useState(initialData?.startMonth ?? defaultStartMonth ?? '')
  const [term, setTerm] = useState<Term>(initialTerm)

  const parseOpt = (val: string) => {
    const n = parseFloat(val)
    return !isNaN(n) && n > 0 ? n : undefined
  }

  const handleSubmit = () => {
    if (!title.trim()) return
    onConfirm({
      title: title.trim(),
      description: description.trim() || undefined,
      amount: parseOpt(amount),
      monthlySavings: parseOpt(monthlySavings),
      targetDate: targetDate || undefined,
      startMonth: startMonth || undefined,
      isActive: initialData?.isActive ?? true,
      isEmergencyFund: initialData?.isEmergencyFund ?? false,
    }, term)
  }

  const inputClass = 'w-full border border-secondary-200 dark:border-secondary-700 rounded-lg px-3 py-2.5 text-sm text-secondary-900 dark:text-white dark:bg-secondary-700 outline-none focus:ring-2 focus:ring-primary-300'

  return (
    <div className="flex flex-col gap-4">
      <div>
        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-200 mb-1.5">{t('goals.form.goalName')}</label>
        <input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit() }}
          placeholder={t('goals.form.goalNamePlaceholder')}
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-200 mb-1.5">{t('goals.form.descriptionOptional')}</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={t('goals.form.descriptionPlaceholder')}
          rows={2}
          className={`${inputClass} resize-none`}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-200 mb-2">{t('goals.form.term')}</label>
        <div className="grid grid-cols-3 gap-2">
          {TERMS.map((termOption) => (
            <button
              key={termOption}
              type="button"
              onClick={() => setTerm(termOption)}
              className={`py-2 rounded-lg text-xs font-medium border transition-colors ${
                term === termOption ? TERM_CONFIG[termOption].selectedClass : 'text-secondary-600 dark:text-secondary-300 border-secondary-200 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700'
              }`}
            >
              {t(TERM_CONFIG[termOption].label)}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-secondary-100 dark:border-secondary-700 pt-3">
        <p className="text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide mb-3">
          {t('goals.form.trackingOptional')}
        </p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-secondary-600 dark:text-secondary-300 mb-1.5">{t('goals.form.targetAmount')}</label>
            <input type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-medium text-secondary-600 dark:text-secondary-300 mb-1.5">{t('goals.form.monthlyContribution')}</label>
            <input type="number" min="0" value={monthlySavings} onChange={(e) => setMonthlySavings(e.target.value)} placeholder="0" className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-medium text-secondary-600 dark:text-secondary-300 mb-1.5">{t('goals.form.targetDate')}</label>
            <MonthPicker value={targetDate} onChange={setTargetDate} />
          </div>
          <div>
            <label className="block text-xs font-medium text-secondary-600 dark:text-secondary-300 mb-1.5">Mes de inicio (opcional)</label>
            <MonthPicker value={startMonth} onChange={setStartMonth} clearable placeholder="Sin mes de inicio" />
          </div>
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <button
          onClick={handleSubmit}
          disabled={!title.trim()}
          className="flex-1 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {initialData ? t('goals.form.saveChanges') : t('goals.form.createGoal')}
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

// ─── Month nav helpers ────────────────────────────────────────────────────────

const currentMonthYear = () => new Date().toISOString().slice(0, 7)

const prevMonthYear = (my: string): string => {
  const [y, m] = my.split('-').map(Number)
  return new Date(y, m - 2, 1).toISOString().slice(0, 7)
}

const nextMonthYear = (my: string): string => {
  const [y, m] = my.split('-').map(Number)
  return new Date(y, m, 1).toISOString().slice(0, 7)
}

const monthLabel = (my: string): string => {
  const [y, m] = my.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })
}

// ─── Idea helpers ─────────────────────────────────────────────────────────────


const calcProjectedPrice = (amount: number, ratePercent: number, deadlineDate: string): number => {
  const now = new Date()
  const [y, m, d] = deadlineDate.split('-').map(Number)
  const deadline = new Date(y, m - 1, d ?? 1)
  const months = Math.max(0, (deadline.getFullYear() - now.getFullYear()) * 12 + (deadline.getMonth() - now.getMonth()))
  return amount * Math.pow(1 + ratePercent / 100 / 12, months)
}

const formatDeadlineLabel = (deadlineDate: string): string => {
  const parts = deadlineDate.split('-')
  const y = Number(parts[0])
  const m = Number(parts[1]) - 1
  return new Date(y, m, 1).toLocaleDateString('es-CO', { month: 'short', year: 'numeric' })
}

// ─── Main view ────────────────────────────────────────────────────────────────

const Goals = () => {
  const { t } = useTranslation()
  const { formatCurrency } = useUserPreferences()
  const navigate = useNavigate()
  const { columns, setColumns, isLoading: goalsLoading, archivedGoals, loadArchived, handleCreate, handleUpdate, handleDelete: deleteGoal, handleTermChange, handleToggleActive, handleArchive, handleUnarchive, handleMarkAsEmergencyFund, ideas, ideasLoading, handleCreateIdea, handleDeleteIdea, handleConvertIdeaToGoal, handleUpdateIdea } = useGoals()
  const { categories: ideaCategories, getLabelForKey: getCategoryLabel, handleCreate: createCategory } = useGoalCategories()
  const [showNewCategoryForm, setShowNewCategoryForm] = useState(false)
  const [newCategoryLabel, setNewCategoryLabel] = useState('')
  const [newCategoryIcon, setNewCategoryIcon] = useState('')
  const [view, setView] = useState<ViewMode>('cards')
  const [showArchived, setShowArchived] = useState(false)
  const [selectedMonth, setSelectedMonth] = useState(currentMonthYear)
  const isCurrentMonth = useMemo(() => selectedMonth === currentMonthYear(), [selectedMonth])
  const [activeItem, setActiveItem] = useState<{ goal: Goal; term: Term } | null>(null)
  const [overColumn, setOverColumn] = useState<Term | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalInitialTerm, setModalInitialTerm] = useState<Term>('short')
  const [editingGoal, setEditingGoal] = useState<{ goal: Goal; term: Term } | null>(null)
  const [detailGoal, setDetailGoal] = useState<{ goal: Goal; term: Term } | null>(null)
  const [newGoalId, setNewGoalId] = useState<string | null>(null)
  const [formDefaultStartMonth, setFormDefaultStartMonth] = useState<string | undefined>(undefined)
  const [showIdeaForm, setShowIdeaForm] = useState(false)
  const [newIdeaTitle, setNewIdeaTitle] = useState('')
  const [newIdeaAmount, setNewIdeaAmount] = useState('')
  const [convertingIdea, setConvertingIdea] = useState<string | null>(null)
  const [editingIdea, setEditingIdea] = useState<Goal | null>(null)
  const tutorial = useTutorial('goals')
  const [editIdeaTitle, setEditIdeaTitle] = useState('')
  const [editIdeaAmount, setEditIdeaAmount] = useState('')
  const [editIdeaCategory, setEditIdeaCategory] = useState<string>('')
  const [editIdeaDeadline, setEditIdeaDeadline] = useState<string>('')
  const [editIdeaInterestRate, setEditIdeaInterestRate] = useState<string>('')
  const [newIdeaCategory, setNewIdeaCategory] = useState<string>('')
  const [newIdeaDeadline, setNewIdeaDeadline] = useState<string>('')
  const [newIdeaInterestRate, setNewIdeaInterestRate] = useState<string>('')
  const [ideaCategoryFilter, setIdeaCategoryFilter] = useState<string>('all')
  const [ideaWithPriceFilter, setIdeaWithPriceFilter] = useState(false)

  const baseFree = useSelector((s: RootState) => s.projections.data?.summary.free_money ?? 0)
  const topIdeas = useMemo(() => {
    const withPrice = ideas.filter(i => i.amount && i.amount > 0)
    if (withPrice.length === 0) return [] as Array<Goal & { months: number }>
    const di = baseFree > 0 ? Math.round(baseFree / withPrice.length) : 0
    return [...withPrice]
      .sort((a, b) => di > 0 ? Math.ceil(a.amount! / di) - Math.ceil(b.amount! / di) : a.amount! - b.amount!)
      .slice(0, 2)
      .map(i => ({ ...i, months: di > 0 ? Math.ceil(i.amount! / di) : 0 }))
  }, [ideas, baseFree])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  )

  const findContainer = (id: UniqueIdentifier): Term | null => {
    if (TERMS.includes(id as Term)) return id as Term
    for (const term of TERMS) {
      if (columns[term].some((g) => g.id === id)) return term
    }
    return null
  }

  const handleDragStart = ({ active }: DragStartEvent) => {
    const term = findContainer(active.id)
    if (!term) return
    const goal = columns[term].find((g) => g.id === active.id)
    if (goal) setActiveItem({ goal, term })
  }

  const handleDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) { setOverColumn(null); return }
    const activeContainer = findContainer(active.id)
    const overContainer = findContainer(over.id)
    setOverColumn(overContainer)
    if (!activeContainer || !overContainer || activeContainer === overContainer) return
    setColumns((prev) => {
      const activeItems = prev[activeContainer]
      const overItems = prev[overContainer]
      const activeIndex = activeItems.findIndex((i) => i.id === active.id)
      const overIndex = overItems.findIndex((i) => i.id === over.id)
      const newIndex = overIndex >= 0 ? overIndex : overItems.length
      return {
        ...prev,
        [activeContainer]: activeItems.filter((i) => i.id !== active.id),
        [overContainer]: [
          ...overItems.slice(0, newIndex),
          activeItems[activeIndex],
          ...overItems.slice(newIndex),
        ],
      }
    })
  }

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    const finalContainer = findContainer(active.id)
    if (activeItem && finalContainer && activeItem.term !== finalContainer) {
      handleTermChange(active.id as string, finalContainer)
    }
    setActiveItem(null)
    setOverColumn(null)
    if (!over || active.id === over.id) return
    const activeContainer = findContainer(active.id)
    const overContainer = findContainer(over.id)
    if (!activeContainer || !overContainer || activeContainer !== overContainer) return
    setColumns((prev) => {
      const items = prev[activeContainer]
      const from = items.findIndex((i) => i.id === active.id)
      const to = items.findIndex((i) => i.id === over.id)
      if (from === to) return prev
      return { ...prev, [activeContainer]: arrayMove(items, from, to) }
    })
  }

  const openCreate = (term: Term, startMonth?: string) => {
    setEditingGoal(null)
    setModalInitialTerm(term)
    setFormDefaultStartMonth(startMonth)
    setIsModalOpen(true)
  }

  const openEdit = (goal: Goal, term: Term) => {
    setDetailGoal(null)
    setEditingGoal({ goal, term })
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingGoal(null)
    setFormDefaultStartMonth(undefined)
  }

  const handleFormConfirm = (data: Omit<Goal, 'id'>, term: Term) => {
    if (editingGoal) {
      handleUpdate(editingGoal.goal, data, term, editingGoal.term)
      closeModal()
    } else {
      closeModal()
      handleCreate(data, term).then(id => {
        if (id) {
          setNewGoalId(id)
          setTimeout(() => setNewGoalId(null), 3000)
        }
      })
    }
  }

  const handleDelete = (term: Term, id: string) => {
    deleteGoal(term, id)
  }

  const toggleArchived = () => {
    if (!showArchived) loadArchived()
    setShowArchived(v => !v)
  }

  const totalGoals = TERMS.reduce((sum, t) => sum + columns[t].filter(g => g.isActive).length, 0)
  const totalAmount = TERMS.reduce((sum, t) => sum + columns[t].filter(g => g.isActive).reduce((s, g) => s + (g.amount ?? 0), 0), 0)
  const totalSaved = TERMS.reduce((sum, t) => sum + columns[t].filter(g => g.isActive).reduce((s, g) => s + (g.currentAmount ?? 0), 0), 0)

  const allGoals: { goal: Goal; term: Term }[] = TERMS.flatMap((term) =>
    columns[term].map((goal) => ({ goal, term }))
  )

  if (goalsLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 pb-20">
      {tutorial.isOpen && tutorial.config && (
        <TutorialModal
          config={tutorial.config}
          step={tutorial.step}
          onNext={tutorial.next}
          onPrev={tutorial.prev}
          onClose={tutorial.close}
        />
      )}
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-2">
          <div>
            <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">{t('goals.title')}</h1>
            <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-0.5">
              {t('goals.subtitle', { count: totalGoals })}
              {totalAmount > 0 && ` · ${formatCurrency(totalAmount)} proyectados`}
              {totalSaved > 0 && ` · ${formatCurrency(totalSaved)} ahorrados`}
            </p>
          </div>
          <button
            onClick={tutorial.open}
            className="p-1.5 text-secondary-300 dark:text-secondary-600 hover:text-primary-500 dark:hover:text-primary-400 transition-colors mt-1 shrink-0"
            title="Cómo usar Objetivos"
          >
            <HelpCircle size={18} />
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isCurrentMonth && (
            <div className="flex items-center gap-0.5 bg-secondary-100 dark:bg-secondary-700 rounded-lg p-1">
              <button
                onClick={() => setView('cards')}
                title={t('goals.viewCards')}
                className={`p-1.5 rounded-md transition-colors ${
                  view === 'cards' ? 'bg-white dark:bg-secondary-600 shadow-sm text-secondary-900 dark:text-white' : 'text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-200'
                }`}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                onClick={() => setView('kanban')}
                title={t('goals.viewKanban')}
                className={`p-1.5 rounded-md transition-colors ${
                  view === 'kanban' ? 'bg-white dark:bg-secondary-600 shadow-sm text-secondary-900 dark:text-white' : 'text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-200'
                }`}
              >
                <Columns size={16} />
              </button>
            </div>
          )}
          <button
            onClick={() => openCreate('short', isCurrentMonth ? undefined : selectedMonth)}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm"
          >
            <Plus size={16} />
            {t('goals.newGoal')}
          </button>
        </div>
      </div>

      {/* Month navigation */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setSelectedMonth(prevMonthYear(selectedMonth))}
          className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
        >
          <ChevronLeft size={16} className="text-secondary-500" />
        </button>
        <span className="text-sm font-semibold text-secondary-700 dark:text-secondary-300 w-44 text-center capitalize">
          {monthLabel(selectedMonth)}
        </span>
        <button
          onClick={() => setSelectedMonth(nextMonthYear(selectedMonth))}
          disabled={selectedMonth >= currentMonthYear()}
          className="p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronRight size={16} className="text-secondary-500" />
        </button>
        {!isCurrentMonth && (
          <button
            onClick={() => setSelectedMonth(currentMonthYear())}
            className="ml-2 text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors"
          >
            Ir a hoy
          </button>
        )}
      </div>

      {/* Goal cards (all months — cards view, or past month always) */}
      {(view === 'cards' || !isCurrentMonth) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {allGoals.map(({ goal, term }) => (
            <GoalProgressCard
              key={goal.id}
              goal={goal}
              term={term}
              isNew={goal.id === newGoalId}
              onClick={() => setDetailGoal({ goal, term })}
              onEdit={() => openEdit(goal, term)}
              onDelete={() => handleDelete(term, goal.id)}
              onToggle={() => handleToggleActive(goal.id, term)}
              onArchive={() => handleArchive(goal.id, term)}
              onMarkEmergencyFund={() => handleMarkAsEmergencyFund(goal.id, term)}
            />
          ))}
          {allGoals.length === 0 && (
            <div className="col-span-3 text-center py-16 text-secondary-400 text-sm">
              {t('goals.emptyState')}
            </div>
          )}
        </div>
      )}

      {/* Kanban view (current month only) */}
      {isCurrentMonth && view === 'kanban' && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TERMS.map((term) => (
              <GoalColumn
                key={term}
                term={term}
                goals={columns[term]}
                isOver={overColumn === term}
                newGoalId={newGoalId}
                onAdd={() => openCreate(term)}
                onEdit={(goal) => openEdit(goal, term)}
                onDelete={(id) => handleDelete(term, id)}
                onToggle={(id) => handleToggleActive(id, term)}
                onArchive={(id) => handleArchive(id, term)}
                onDetail={(goal) => setDetailGoal({ goal, term })}
                onMarkEmergencyFund={(id) => handleMarkAsEmergencyFund(id, term)}
              />
            ))}
          </div>

          <DragOverlay dropAnimation={{ duration: 150, easing: 'ease' }}>
            {activeItem && (
              <GoalCardOverlay goal={activeItem.goal} term={activeItem.term} />
            )}
          </DragOverlay>
        </DndContext>
      )}

      {/* Past month: contributions history */}
      {!isCurrentMonth && (
        <GoalHistoryView
          monthYear={selectedMonth}
          onMonthYearChange={setSelectedMonth}
          hideNavigation
        />
      )}

      {/* Archived goals section (all months) */}
      <div className="border border-secondary-200 dark:border-secondary-700 rounded-xl overflow-hidden">
        <button
          onClick={toggleArchived}
          className="w-full flex items-center justify-between px-4 py-3 bg-secondary-50 dark:bg-secondary-800 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors text-sm font-medium text-secondary-600 dark:text-secondary-300"
        >
          <span className="flex items-center gap-2">
            <Archive size={15} />
            Objetivos archivados
          </span>
          {showArchived ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
        {showArchived && (
          <div className="divide-y divide-secondary-100 dark:divide-secondary-700">
            {archivedGoals.length === 0 ? (
              <p className="text-xs text-secondary-400 text-center py-6">No hay objetivos archivados</p>
            ) : (
              archivedGoals.map(goal => (
                <div key={goal.id} className="flex items-center justify-between px-4 py-3 bg-white dark:bg-secondary-800">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-secondary-700 dark:text-secondary-300 truncate">{goal.title}</p>
                    {goal.description && (
                      <p className="text-xs text-secondary-400 truncate">{goal.description}</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleUnarchive(goal.id)}
                    title="Restaurar objetivo"
                    className="ml-3 flex items-center gap-1.5 shrink-0 text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                  >
                    <RotateCcw size={13} />
                    Restaurar
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Ideas section */}
      <div className="border border-secondary-200 dark:border-secondary-700 rounded-2xl bg-white dark:bg-secondary-800 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-secondary-100 dark:border-secondary-700">
          <div className="flex items-center gap-2">
            <Lightbulb size={16} className="text-amber-500" />
            <h2 className="text-base font-semibold text-secondary-900 dark:text-white">Ideas</h2>
            {ideas.length > 0 && (
              <span className="text-xs text-secondary-400 dark:text-secondary-500 font-medium">({ideas.length})</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowIdeaForm(v => !v)}
            className="flex items-center gap-1.5 text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors font-medium"
          >
            <Plus size={13} />
            Nueva idea
          </button>
        </div>

        {showIdeaForm && (
          <div className="px-5 py-4 border-b border-secondary-100 dark:border-secondary-700 bg-secondary-50 dark:bg-secondary-700/30">
            <div className="flex flex-col gap-3">
              <input
                type="text"
                placeholder="¿En qué invertirías?"
                value={newIdeaTitle}
                onChange={e => setNewIdeaTitle(e.target.value)}
                autoFocus
                className="w-full px-3 py-2 text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <div className="grid grid-cols-2 gap-2">
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-secondary-400 text-xs">$</span>
                  <input
                    type="number"
                    placeholder="Monto (opcional)"
                    value={newIdeaAmount}
                    onChange={e => setNewIdeaAmount(e.target.value)}
                    className="w-full pl-6 pr-3 py-2 text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <MonthPicker
                  value={newIdeaDeadline}
                  onChange={setNewIdeaDeadline}
                  clearable
                  placeholder="¿Para cuándo?"
                />
              </div>
              {newIdeaAmount && (
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-secondary-400 text-xs">%</span>
                  <input
                    type="number"
                    placeholder="Tasa de inflación anual (opcional)"
                    min="0"
                    step="0.1"
                    value={newIdeaInterestRate}
                    onChange={e => setNewIdeaInterestRate(e.target.value)}
                    className="w-full pl-7 pr-3 py-2 text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              )}
              <div className="flex flex-wrap gap-1.5">
                {ideaCategories.map(cat => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => setNewIdeaCategory(prev => prev === cat.name ? '' : cat.name)}
                    className={`px-2.5 py-1 text-xs rounded-full border transition-colors ${
                      newIdeaCategory === cat.name
                        ? 'bg-amber-100 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-400'
                        : 'border-secondary-200 dark:border-secondary-600 text-secondary-500 dark:text-secondary-400 hover:border-amber-300 hover:text-amber-600'
                    }`}
                  >
                    {cat.icon ? `${cat.icon} ` : ''}{cat.label}
                  </button>
                ))}
                {showNewCategoryForm ? (
                  <div className="flex items-center gap-1">
                    <input
                      value={newCategoryIcon}
                      onChange={e => setNewCategoryIcon(e.target.value)}
                      className="w-10 px-1.5 py-0.5 text-xs border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-center"
                      placeholder="🏷️"
                      maxLength={2}
                    />
                    <input
                      value={newCategoryLabel}
                      onChange={async e => setNewCategoryLabel(e.target.value)}
                      onKeyDown={async e => {
                        if (e.key === 'Enter' && newCategoryLabel.trim()) {
                          const res = await createCategory(newCategoryLabel.trim(), newCategoryIcon.trim() || null)
                          if (res.success) {
                            setNewIdeaCategory(res.data.name)
                            setShowNewCategoryForm(false); setNewCategoryLabel(''); setNewCategoryIcon('')
                          }
                        }
                        if (e.key === 'Escape') { setShowNewCategoryForm(false); setNewCategoryLabel(''); setNewCategoryIcon('') }
                      }}
                      autoFocus
                      className="w-24 px-1.5 py-0.5 text-xs border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white"
                      placeholder="Nombre"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (newCategoryLabel.trim()) {
                          const res = await createCategory(newCategoryLabel.trim(), newCategoryIcon.trim() || null)
                          if (res.success) {
                            setNewIdeaCategory(res.data.name)
                            setShowNewCategoryForm(false); setNewCategoryLabel(''); setNewCategoryIcon('')
                          }
                        }
                      }}
                      className="px-1.5 py-0.5 text-xs text-primary-600 hover:text-primary-700"
                    >
                      OK
                    </button>
                    <button type="button" onClick={() => { setShowNewCategoryForm(false); setNewCategoryLabel(''); setNewCategoryIcon('') }} className="text-xs text-secondary-400 hover:text-secondary-600">✕</button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowNewCategoryForm(true)}
                    className="px-2.5 py-1 text-xs rounded-full border border-dashed border-secondary-300 dark:border-secondary-600 text-secondary-400 hover:text-primary-500 hover:border-primary-400 transition-colors"
                  >
                    + Nueva
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (newIdeaTitle.trim()) {
                      handleCreateIdea(newIdeaTitle.trim(), newIdeaAmount ? parseFloat(newIdeaAmount) : null, newIdeaCategory || null, newIdeaDeadline || null, newIdeaInterestRate ? parseFloat(newIdeaInterestRate) : null)
                      setNewIdeaTitle(''); setNewIdeaAmount(''); setNewIdeaCategory(''); setNewIdeaDeadline(''); setNewIdeaInterestRate(''); setShowIdeaForm(false)
                    }
                  }}
                  disabled={!newIdeaTitle.trim()}
                  className="flex-1 py-2 text-xs font-medium bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Guardar
                </button>
                <button
                  type="button"
                  onClick={() => { setShowIdeaForm(false); setNewIdeaTitle(''); setNewIdeaAmount(''); setNewIdeaCategory(''); setNewIdeaDeadline(''); setNewIdeaInterestRate('') }}
                  className="px-4 py-2 text-xs text-secondary-400 hover:text-secondary-600 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        {!ideasLoading && topIdeas.length > 0 && (
          <div className="mx-5 my-3 bg-primary-50 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-800 rounded-xl p-3">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-primary-700 dark:text-primary-400">Ideas más accesibles</p>
              <button onClick={() => navigate('/projections?tab=ideas')} className="flex items-center gap-1 text-xs font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 transition-colors">
                Simular <ArrowRight size={11} />
              </button>
            </div>
            <div className="flex flex-col gap-1.5">
              {topIdeas.map(idea => (
                <div key={idea.id} className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">{idea.title}</span>
                  <div className="flex items-center gap-2 shrink-0 text-xs">
                    {idea.months > 0 && <span className="font-semibold text-primary-600 dark:text-primary-400">{idea.months} mes{idea.months !== 1 ? 'es' : ''}</span>}
                    <span className="text-secondary-400">{formatCurrency(idea.amount!)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {ideasLoading ? (
          <div className="py-8 flex justify-center">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-500" />
          </div>
        ) : ideas.length === 0 ? (
          <div className="py-8 text-center text-sm text-secondary-400 dark:text-secondary-500">
            Sin ideas aún. ¡Anota en qué te gustaría invertir!
          </div>
        ) : (() => {
          const presentCategories = [...new Set(ideas.map(i => i.ideaCategory).filter(Boolean))] as string[]
          const filteredIdeas = ideas.filter(i => {
            if (ideaWithPriceFilter && !i.amount) return false
            if (ideaCategoryFilter !== 'all' && i.ideaCategory !== ideaCategoryFilter) return false
            return true
          })
          return (
            <>
              {(presentCategories.length > 0 || ideas.some(i => i.amount)) && (
                <div className="px-5 py-2 border-b border-secondary-50 dark:border-secondary-700 flex items-center gap-2 flex-wrap">
                  <Filter size={12} className="text-secondary-400 shrink-0" />
                  <button
                    type="button"
                    onClick={() => setIdeaCategoryFilter('all')}
                    className={`px-2.5 py-0.5 text-xs rounded-full border transition-colors ${ideaCategoryFilter === 'all' ? 'bg-secondary-700 dark:bg-secondary-200 border-secondary-700 dark:border-secondary-200 text-white dark:text-secondary-900' : 'border-secondary-200 dark:border-secondary-600 text-secondary-500 hover:border-secondary-400'}`}
                  >
                    Todas
                  </button>
                  {presentCategories.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setIdeaCategoryFilter(prev => prev === cat ? 'all' : cat)}
                      className={`px-2.5 py-0.5 text-xs rounded-full border transition-colors ${ideaCategoryFilter === cat ? 'bg-amber-100 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-400' : 'border-secondary-200 dark:border-secondary-600 text-secondary-500 hover:border-amber-300 hover:text-amber-600'}`}
                    >
                      {getCategoryLabel(cat)}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setIdeaWithPriceFilter(v => !v)}
                    className={`ml-auto px-2.5 py-0.5 text-xs rounded-full border transition-colors ${ideaWithPriceFilter ? 'bg-primary-100 dark:bg-primary-900/30 border-primary-300 text-primary-700 dark:text-primary-400' : 'border-secondary-200 dark:border-secondary-600 text-secondary-500 hover:border-primary-300 hover:text-primary-600'}`}
                  >
                    Solo con precio
                  </button>
                </div>
              )}
              <ul className="divide-y divide-secondary-50 dark:divide-secondary-700">
                {filteredIdeas.map(idea => (
                  <li key={idea.id} className="px-5 py-3">
                    {editingIdea?.id === idea.id ? (
                      <div className="flex flex-col gap-2.5 w-full">
                        <input
                          type="text"
                          value={editIdeaTitle}
                          onChange={e => setEditIdeaTitle(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Escape') setEditingIdea(null)
                          }}
                          autoFocus
                          className="w-full px-3 py-1.5 text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <div className="relative">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-secondary-400 text-xs">$</span>
                            <input
                              type="number"
                              placeholder="Monto (opcional)"
                              value={editIdeaAmount}
                              onChange={e => setEditIdeaAmount(e.target.value)}
                              className="w-full pl-6 pr-3 py-1.5 text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                            />
                          </div>
                          <MonthPicker
                            value={editIdeaDeadline}
                            onChange={setEditIdeaDeadline}
                            clearable
                            compact
                            placeholder="¿Para cuándo?"
                          />
                        </div>
                        {editIdeaAmount && (
                          <div className="relative">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-secondary-400 text-xs">%</span>
                            <input
                              type="number"
                              placeholder="Tasa de inflación anual"
                              min="0"
                              step="0.1"
                              value={editIdeaInterestRate}
                              onChange={e => setEditIdeaInterestRate(e.target.value)}
                              className="w-full pl-7 pr-3 py-1.5 text-sm border border-secondary-200 dark:border-secondary-600 rounded-lg bg-white dark:bg-secondary-700 text-secondary-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                            />
                          </div>
                        )}
                        <div className="flex flex-wrap gap-1.5">
                          {ideaCategories.map(cat => (
                            <button
                              key={cat.name}
                              type="button"
                              onClick={() => setEditIdeaCategory(prev => prev === cat.name ? '' : cat.name)}
                              className={`px-2.5 py-0.5 text-xs rounded-full border transition-colors ${
                                editIdeaCategory === cat.name
                                  ? 'bg-amber-100 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-400'
                                  : 'border-secondary-200 dark:border-secondary-600 text-secondary-500 hover:border-amber-300 hover:text-amber-600'
                              }`}
                            >
                              {cat.icon ? `${cat.icon} ` : ''}{cat.label}
                            </button>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (editIdeaTitle.trim()) {
                                handleUpdateIdea(idea.id, editIdeaTitle.trim(), editIdeaAmount ? parseFloat(editIdeaAmount) : null, editIdeaCategory || null, editIdeaDeadline || null, editIdeaInterestRate ? parseFloat(editIdeaInterestRate) : null)
                                setEditingIdea(null)
                              }
                            }}
                            disabled={!editIdeaTitle.trim()}
                            className="flex-1 py-1.5 text-xs font-medium bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                          >
                            Guardar
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingIdea(null)}
                            className="px-4 py-1.5 text-xs text-secondary-400 hover:text-secondary-600 transition-colors"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start gap-3">
                        <Lightbulb size={14} className="text-amber-400 shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-medium text-secondary-800 dark:text-secondary-200">{idea.title}</p>
                            {idea.ideaCategory && (
                              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-800">
                                {getCategoryLabel(idea.ideaCategory)}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                            <p className="text-xs text-secondary-400 dark:text-secondary-500">
                              {idea.amount ? formatCurrency(idea.amount) : 'Sin precio definido'}
                            </p>
                            {idea.amount && idea.ideaInterestRate && idea.ideaDeadline && (() => {
                              const projected = calcProjectedPrice(idea.amount, idea.ideaInterestRate, idea.ideaDeadline + '-01')
                              if (Math.abs(projected - idea.amount) < 1) return null
                              return <span className="text-xs text-amber-500 dark:text-amber-400">→ {formatCurrency(Math.round(projected))} en {formatDeadlineLabel(idea.ideaDeadline)}</span>
                            })()}
                            {idea.ideaDeadline && !idea.ideaInterestRate && (
                              <span className="text-xs text-secondary-400 dark:text-secondary-500">Para {formatDeadlineLabel(idea.ideaDeadline)}</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {convertingIdea === idea.id ? (
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs text-secondary-500">Término:</span>
                              {(['short', 'medium', 'long'] as GoalTerm[]).map(term => (
                                <button
                                  key={term}
                                  type="button"
                                  onClick={() => { handleConvertIdeaToGoal(idea.id, term); setConvertingIdea(null) }}
                                  className="text-xs px-2 py-1 rounded-lg border border-secondary-200 dark:border-secondary-600 hover:border-primary-400 hover:text-primary-600 transition-colors text-secondary-600 dark:text-secondary-300"
                                >
                                  {term === 'short' ? 'Corto' : term === 'medium' ? 'Medio' : 'Largo'}
                                </button>
                              ))}
                              <button
                                type="button"
                                onClick={() => setConvertingIdea(null)}
                                className="text-secondary-400 hover:text-secondary-600 transition-colors ml-1"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setConvertingIdea(null)
                                  setEditingIdea(idea)
                                  setEditIdeaTitle(idea.title)
                                  setEditIdeaAmount(idea.amount?.toString() ?? '')
                                  setEditIdeaCategory(idea.ideaCategory ?? '')
                                  setEditIdeaDeadline(idea.ideaDeadline ?? '')
                                  setEditIdeaInterestRate(idea.ideaInterestRate?.toString() ?? '')
                                }}
                                title="Editar idea"
                                className="text-secondary-300 hover:text-secondary-600 dark:hover:text-secondary-300 transition-colors"
                              >
                                <Edit2 size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConvertingIdea(idea.id)}
                                title="Convertir en objetivo"
                                className="text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                              >
                                <ArrowRight size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteIdea(idea.id)}
                                className="text-secondary-300 hover:text-red-500 transition-colors"
                              >
                                <Trash2 size={13} />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </li>
                ))}
                {filteredIdeas.length === 0 && (
                  <li className="px-5 py-6 text-center text-sm text-secondary-400 dark:text-secondary-500">
                    No hay ideas que coincidan con los filtros.
                  </li>
                )}
              </ul>
            </>
          )
        })()}
      </div>

      {/* Detail modal */}
      {detailGoal && (
        <GoalDetailModal
          goal={detailGoal.goal}
          term={detailGoal.term}
          onClose={() => setDetailGoal(null)}
          onEdit={() => openEdit(detailGoal.goal, detailGoal.term)}
        />
      )}

      {/* Edit / create modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingGoal ? t('goals.editGoal') : t('goals.newGoal')}
      >
        <GoalForm
          key={editingGoal?.goal.id ?? 'new'}
          initialData={editingGoal?.goal}
          initialTerm={editingGoal?.term ?? modalInitialTerm}
          defaultStartMonth={editingGoal ? undefined : formDefaultStartMonth}
          onConfirm={handleFormConfirm}
          onCancel={closeModal}
        />
      </Modal>
    </div>
  )
}

export default Goals
