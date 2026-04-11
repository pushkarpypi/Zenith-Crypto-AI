import { useMemo } from 'react'
import { motion } from 'motion/react'
import {
  Flame,
  Trophy,
  Star,
  Target,
  TrendingUp,
  Award,
  Zap,
  Lock,
  CheckCircle,
  BarChart2,
  Shield,
  Brain,
} from 'lucide-react'
import type { Signals } from '@/server/lib/db.types'

interface Props {
  signals: Signals[]
  stats: {
    total: number
    active: number
    closed: number
    wins: number
    losses: number
    winRate: number
    totalPnL: number
  }
}

interface Badge {
  id: string
  name: string
  description: string
  icon: React.ElementType
  color: string
  bg: string
  earned: boolean
  progress?: number
  maxProgress?: number
}

interface Achievement {
  label: string
  value: string | number
  icon: React.ElementType
  color: string
  sublabel?: string
}

function calculateStreak(signals: Signals[]): number {
  const closed = [...signals]
    .filter((s) => s.status === 'closed' && s.result)
    .sort(
      (a, b) =>
        new Date(b.$updatedAt).getTime() - new Date(a.$updatedAt).getTime(),
    )

  let streak = 0
  for (const s of closed) {
    if (s.result === 'win') streak++
    else break
  }
  return streak
}

function getLongestWinStreak(signals: Signals[]): number {
  const closed = [...signals]
    .filter((s) => s.status === 'closed' && s.result)
    .sort(
      (a, b) =>
        new Date(a.$updatedAt).getTime() - new Date(b.$updatedAt).getTime(),
    )

  let maxStreak = 0
  let current = 0
  for (const s of closed) {
    if (s.result === 'win') {
      current++
      maxStreak = Math.max(maxStreak, current)
    } else {
      current = 0
    }
  }
  return maxStreak
}

function getLevel(
  totalSignals: number,
  wins: number,
): { level: number; title: string; xp: number; nextXp: number } {
  const xp = totalSignals * 10 + wins * 25
  if (xp < 100) return { level: 1, title: 'Rookie Trader', xp, nextXp: 100 }
  if (xp < 300) return { level: 2, title: 'Signal Apprentice', xp, nextXp: 300 }
  if (xp < 600) return { level: 3, title: 'Chart Reader', xp, nextXp: 600 }
  if (xp < 1000) return { level: 4, title: 'Market Analyst', xp, nextXp: 1000 }
  if (xp < 1500) return { level: 5, title: 'Trend Hunter', xp, nextXp: 1500 }
  if (xp < 2500) return { level: 6, title: 'Alpha Trader', xp, nextXp: 2500 }
  if (xp < 4000)
    return { level: 7, title: 'Master Strategist', xp, nextXp: 4000 }
  return { level: 8, title: 'Legend', xp, nextXp: 9999 }
}

export function StreakTracker({ signals, stats }: Props) {
  const streak = useMemo(() => calculateStreak(signals), [signals])
  const longestStreak = useMemo(() => getLongestWinStreak(signals), [signals])
  const levelInfo = useMemo(() => getLevel(stats.total, stats.wins), [stats])
  const xpProgress =
    ((levelInfo.xp -
      (levelInfo.level === 1
        ? 0
        : [0, 100, 300, 600, 1000, 1500, 2500, 4000][levelInfo.level - 1]!)) /
      (levelInfo.nextXp -
        [0, 100, 300, 600, 1000, 1500, 2500, 4000][levelInfo.level - 1]!)) *
    100

  const badges: Badge[] = useMemo(
    () => [
      {
        id: 'first_signal',
        name: 'First Blood',
        description: 'Created your first signal',
        icon: Zap,
        color: 'text-yellow-400',
        bg: 'bg-yellow-500/20',
        earned: stats.total >= 1,
      },
      {
        id: 'first_win',
        name: 'Winner',
        description: 'Closed your first winning trade',
        icon: Trophy,
        color: 'text-amber-400',
        bg: 'bg-amber-500/20',
        earned: stats.wins >= 1,
      },
      {
        id: 'five_wins',
        name: 'Hot Streak',
        description: 'Achieved 5 total wins',
        icon: Flame,
        color: 'text-orange-400',
        bg: 'bg-orange-500/20',
        earned: stats.wins >= 5,
        progress: Math.min(stats.wins, 5),
        maxProgress: 5,
      },
      {
        id: 'ten_signals',
        name: 'Prolific',
        description: 'Created 10 signals',
        icon: BarChart2,
        color: 'text-blue-400',
        bg: 'bg-blue-500/20',
        earned: stats.total >= 10,
        progress: Math.min(stats.total, 10),
        maxProgress: 10,
      },
      {
        id: 'win_rate_70',
        name: 'Precision',
        description: 'Achieve 70%+ win rate (min 5 trades)',
        icon: Target,
        color: 'text-emerald-400',
        bg: 'bg-emerald-500/20',
        earned: stats.winRate >= 70 && stats.closed >= 5,
      },
      {
        id: 'streak_3',
        name: 'On Fire',
        description: '3+ consecutive wins',
        icon: Flame,
        color: 'text-rose-400',
        bg: 'bg-rose-500/20',
        earned: longestStreak >= 3,
      },
      {
        id: 'win_rate_80',
        name: 'Sharpshooter',
        description: 'Achieve 80%+ win rate (min 10 trades)',
        icon: Award,
        color: 'text-violet-400',
        bg: 'bg-violet-500/20',
        earned: stats.winRate >= 80 && stats.closed >= 10,
      },
      {
        id: 'twenty_five_signals',
        name: 'Veteran',
        description: 'Created 25 signals',
        icon: Shield,
        color: 'text-cyan-400',
        bg: 'bg-cyan-500/20',
        earned: stats.total >= 25,
        progress: Math.min(stats.total, 25),
        maxProgress: 25,
      },
      {
        id: 'positive_pnl',
        name: 'In the Green',
        description: 'Positive total P&L',
        icon: TrendingUp,
        color: 'text-teal-400',
        bg: 'bg-teal-500/20',
        earned: stats.totalPnL > 0,
      },
      {
        id: 'ai_master',
        name: 'AI Whisperer',
        description: '5+ AI-generated signals created',
        icon: Brain,
        color: 'text-purple-400',
        bg: 'bg-purple-500/20',
        earned: stats.total >= 5,
      },
      {
        id: 'streak_5',
        name: 'Unstoppable',
        description: '5+ consecutive wins',
        icon: Star,
        color: 'text-amber-300',
        bg: 'bg-amber-400/20',
        earned: longestStreak >= 5,
      },
      {
        id: 'fifty_signals',
        name: 'Centurion',
        description: 'Created 50 signals',
        icon: CheckCircle,
        color: 'text-emerald-300',
        bg: 'bg-emerald-400/20',
        earned: stats.total >= 50,
        progress: Math.min(stats.total, 50),
        maxProgress: 50,
      },
    ],
    [stats, longestStreak],
  )

  const earnedBadges = badges.filter((b) => b.earned)
  const unearnedBadges = badges.filter((b) => !b.earned)

  const achievements: Achievement[] = [
    {
      label: 'Current Streak',
      value: streak,
      icon: Flame,
      color: streak > 0 ? 'text-orange-400' : 'text-slate-500',
      sublabel:
        streak > 0
          ? `${streak} win${streak !== 1 ? 's' : ''} in a row 🔥`
          : 'Start trading to build a streak',
    },
    {
      label: 'Longest Streak',
      value: longestStreak,
      icon: Trophy,
      color: 'text-amber-400',
      sublabel:
        longestStreak > 0
          ? `Personal best: ${longestStreak} wins`
          : 'Not yet achieved',
    },
    {
      label: 'Win Rate',
      value: `${stats.winRate}%`,
      icon: Target,
      color:
        stats.winRate >= 60
          ? 'text-emerald-400'
          : stats.winRate >= 40
            ? 'text-yellow-400'
            : 'text-rose-400',
      sublabel:
        stats.closed > 0
          ? `${stats.wins}W / ${stats.losses}L from ${stats.closed} closed`
          : 'No closed trades yet',
    },
    {
      label: 'Total P&L',
      value: `${stats.totalPnL > 0 ? '+' : ''}${stats.totalPnL.toFixed(2)}%`,
      icon: TrendingUp,
      color:
        stats.totalPnL > 0
          ? 'text-emerald-400'
          : stats.totalPnL < 0
            ? 'text-rose-400'
            : 'text-slate-400',
      sublabel: 'Cumulative across all signals',
    },
  ]

  const LEVEL_COLORS = [
    '',
    'from-slate-500 to-slate-600',
    'from-green-500 to-emerald-600',
    'from-blue-500 to-indigo-600',
    'from-violet-500 to-purple-600',
    'from-amber-500 to-orange-600',
    'from-rose-500 to-pink-600',
    'from-yellow-400 to-amber-500',
    'from-cyan-400 to-teal-500',
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500">
          <Trophy className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2
            className="text-xl font-bold text-white"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Trading Achievements
          </h2>
          <p className="text-sm text-slate-400">
            {earnedBadges.length}/{badges.length} badges earned
          </p>
        </div>
      </div>

      {/* Level Card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-5 rounded-2xl bg-gradient-to-br ${LEVEL_COLORS[levelInfo.level]} relative overflow-hidden`}
      >
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-white/60 text-xs uppercase tracking-wider mb-1">
                Level {levelInfo.level}
              </p>
              <h3
                className="text-2xl font-bold text-white"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                {levelInfo.title}
              </h3>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <span className="text-2xl font-black text-white">
                {levelInfo.level}
              </span>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div className="mb-2">
            <div className="flex justify-between text-xs text-white/60 mb-1.5">
              <span>{levelInfo.xp} XP</span>
              <span>
                {levelInfo.level < 8
                  ? `${levelInfo.nextXp} XP to next level`
                  : 'Max Level!'}
              </span>
            </div>
            <div className="h-2 rounded-full bg-black/30 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(xpProgress, 100)}%` }}
                transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                className="h-full rounded-full bg-white/60"
              />
            </div>
          </div>

          <p className="text-xs text-white/50">
            Earn XP by creating signals (+10 each) and winning trades (+25 each)
          </p>
        </div>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {achievements.map((a, index) => (
          <motion.div
            key={a.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + index * 0.05 }}
            className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/50 text-center"
          >
            <a.icon className={`w-5 h-5 mx-auto mb-2 ${a.color}`} />
            <p
              className={`text-xl font-bold ${a.color}`}
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              {a.value}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">{a.label}</p>
            {a.sublabel && (
              <p className="text-xs text-slate-500 mt-1">{a.sublabel}</p>
            )}
          </motion.div>
        ))}
      </div>

      {/* Earned Badges */}
      {earnedBadges.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-400" />
            Earned Badges ({earnedBadges.length})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {earnedBadges.map((badge, index) => (
              <motion.div
                key={badge.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className={`p-4 rounded-xl border border-white/10 ${badge.bg} text-center`}
              >
                <div
                  className={`w-10 h-10 rounded-xl ${badge.bg} flex items-center justify-center mx-auto mb-2 ring-2 ring-white/10`}
                >
                  <badge.icon className={`w-5 h-5 ${badge.color}`} />
                </div>
                <p className={`text-xs font-bold ${badge.color}`}>
                  {badge.name}
                </p>
                <p className="text-xs text-slate-400 mt-0.5 leading-tight">
                  {badge.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Locked Badges */}
      {unearnedBadges.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-400 mb-3 flex items-center gap-2">
            <Lock className="w-4 h-4" />
            Locked ({unearnedBadges.length})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {unearnedBadges.map((badge, index) => (
              <motion.div
                key={badge.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.03 }}
                className="p-4 rounded-xl border border-slate-700/30 bg-slate-800/20 text-center opacity-60"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-700/40 flex items-center justify-center mx-auto mb-2">
                  <Lock className="w-4 h-4 text-slate-500" />
                </div>
                <p className="text-xs font-bold text-slate-500">{badge.name}</p>
                <p className="text-xs text-slate-600 mt-0.5 leading-tight">
                  {badge.description}
                </p>
                {badge.maxProgress && badge.progress !== undefined && (
                  <div className="mt-2">
                    <div className="h-1 rounded-full bg-slate-700 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-slate-500"
                        style={{
                          width: `${(badge.progress / badge.maxProgress) * 100}%`,
                        }}
                      />
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {badge.progress}/{badge.maxProgress}
                    </p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Motivational Footer */}
      {stats.total === 0 && (
        <div className="text-center py-8">
          <p className="text-slate-400 text-sm">
            Create your first signal to start earning XP and unlocking badges!
          </p>
        </div>
      )}
    </div>
  )
}
