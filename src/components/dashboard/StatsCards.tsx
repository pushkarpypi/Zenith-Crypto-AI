import { motion } from 'motion/react'
import {
  TrendingUp,
  TrendingDown,
  Target,
  CheckCircle,
  XCircle,
  Activity,
  Percent,
} from 'lucide-react'

interface Stats {
  total: number
  active: number
  closed: number
  wins: number
  losses: number
  winRate: number
  totalPnL: number
}

interface StatsCardsProps {
  stats: Stats | null
  isLoading?: boolean
}

export function StatsCards({ stats, isLoading }: StatsCardsProps) {
  if (isLoading || !stats) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 animate-pulse"
          >
            <div className="h-4 w-20 bg-slate-700 rounded mb-2" />
            <div className="h-8 w-16 bg-slate-700 rounded" />
          </div>
        ))}
      </div>
    )
  }

  const cards = [
    {
      label: 'Total Signals',
      value: stats.total,
      icon: Target,
      color: 'from-blue-500 to-indigo-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      label: 'Active',
      value: stats.active,
      icon: Activity,
      color: 'from-amber-500 to-orange-500',
      bgColor: 'bg-amber-500/10',
    },
    {
      label: 'Win Rate',
      value: `${stats.winRate}%`,
      icon: Percent,
      color:
        stats.winRate >= 50
          ? 'from-teal-500 to-cyan-500'
          : 'from-red-500 to-rose-500',
      bgColor: stats.winRate >= 50 ? 'bg-teal-500/10' : 'bg-red-500/10',
    },
    {
      label: 'Total P&L',
      value: `${stats.totalPnL >= 0 ? '+' : ''}${stats.totalPnL}%`,
      icon: stats.totalPnL >= 0 ? TrendingUp : TrendingDown,
      color:
        stats.totalPnL >= 0
          ? 'from-teal-500 to-emerald-500'
          : 'from-red-500 to-rose-500',
      bgColor: stats.totalPnL >= 0 ? 'bg-teal-500/10' : 'bg-red-500/10',
    },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map((card, index) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className={`p-4 rounded-xl ${card.bgColor} border border-slate-700/50`}
        >
          <div className="flex items-center gap-2 mb-2">
            <div className={`p-1.5 rounded-lg bg-gradient-to-br ${card.color}`}>
              <card.icon className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-xs text-slate-400">{card.label}</span>
          </div>
          <p
            className="text-2xl font-bold text-white"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            {card.value}
          </p>
        </motion.div>
      ))}
    </div>
  )
}

export function WinLossBar({ wins, losses }: { wins: number; losses: number }) {
  const total = wins + losses
  const winPercent = total > 0 ? (wins / total) * 100 : 50

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50"
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-slate-400">Win/Loss Distribution</span>
        <div className="flex items-center gap-4 text-sm">
          <span className="flex items-center gap-1 text-teal-400">
            <CheckCircle className="w-4 h-4" />
            {wins} Wins
          </span>
          <span className="flex items-center gap-1 text-red-400">
            <XCircle className="w-4 h-4" />
            {losses} Losses
          </span>
        </div>
      </div>

      <div className="h-3 rounded-full bg-slate-700 overflow-hidden flex">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${winPercent}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="h-full bg-gradient-to-r from-teal-500 to-emerald-500"
        />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${100 - winPercent}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="h-full bg-gradient-to-r from-red-500 to-rose-500"
        />
      </div>

      <div className="flex justify-between mt-2 text-xs text-slate-500">
        <span>{winPercent.toFixed(1)}% wins</span>
        <span>{(100 - winPercent).toFixed(1)}% losses</span>
      </div>
    </motion.div>
  )
}
