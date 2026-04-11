import { useMemo } from 'react'
import { motion } from 'motion/react'
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Trophy,
  Clock,
  Zap,
  Target,
  Star,
  Flame,
} from 'lucide-react'
import type { Signals } from '@/server/lib/db.types'

interface StrategyPerformanceProps {
  signals: Signals[]
}

interface StrategyStats {
  name: string
  total: number
  wins: number
  losses: number
  winRate: number
  totalPnL: number
  avgPnL: number
  bestTrade: number
  worstTrade: number
}

interface TimeframeStats {
  timeframe: string
  total: number
  wins: number
  losses: number
  winRate: number
  totalPnL: number
}

interface AssetStats {
  asset: string
  total: number
  wins: number
  losses: number
  winRate: number
  totalPnL: number
}

function WinRateBar({ value }: { value: number }) {
  const color =
    value >= 70
      ? 'bg-emerald-500'
      : value >= 55
        ? 'bg-amber-500'
        : value >= 40
          ? 'bg-orange-500'
          : 'bg-red-500'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(value, 100)}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={`h-full ${color} rounded-full`}
        />
      </div>
      <span
        className={`text-xs font-bold w-10 text-right ${
          value >= 70
            ? 'text-emerald-400'
            : value >= 55
              ? 'text-amber-400'
              : 'text-red-400'
        }`}
      >
        {value.toFixed(0)}%
      </span>
    </div>
  )
}

export function StrategyPerformance({ signals }: StrategyPerformanceProps) {
  const closedSignals = useMemo(
    () => signals.filter((s) => s.status === 'closed'),
    [signals],
  )

  // ── Strategy breakdown (by tags: ai-generated, futures, spot, etc.) ──
  const strategyStats = useMemo((): StrategyStats[] => {
    const map: Record<string, StrategyStats> = {}

    const getStrategyName = (s: Signals): string => {
      const tags = s.tags ?? []
      if (tags.includes('ai-generated') && tags.includes('futures_long'))
        return 'AI Futures Long'
      if (tags.includes('ai-generated') && tags.includes('futures_short'))
        return 'AI Futures Short'
      if (tags.includes('ai-generated') && tags.includes('spot_buy'))
        return 'AI Spot Buy'
      if (tags.includes('ai-generated') && tags.includes('options_call'))
        return 'AI Options Call'
      if (tags.includes('ai-generated') && tags.includes('options_put'))
        return 'AI Options Put'
      if (tags.includes('ai-generated') && tags.includes('bull_spread'))
        return 'AI Bull Spread'
      if (tags.includes('ai-generated') && tags.includes('bear_spread'))
        return 'AI Bear Spread'
      if (tags.includes('ai-generated') && tags.includes('hedge'))
        return 'AI Hedge'
      if (tags.includes('ai-generated') && tags.includes('gemini'))
        return 'AI Signal (Gemini)'
      if (tags.includes('ai-generated')) return 'AI Generated'
      if (s.direction === 'long' && (s.leverage ?? 1) > 1)
        return 'Manual Futures Long'
      if (s.direction === 'short' && (s.leverage ?? 1) > 1)
        return 'Manual Futures Short'
      if (s.direction === 'long') return 'Manual Spot Long'
      if (s.direction === 'short') return 'Manual Short'
      return 'Other'
    }

    for (const s of closedSignals) {
      const name = getStrategyName(s)
      if (!map[name]) {
        map[name] = {
          name,
          total: 0,
          wins: 0,
          losses: 0,
          winRate: 0,
          totalPnL: 0,
          avgPnL: 0,
          bestTrade: 0,
          worstTrade: 0,
        }
      }
      map[name].total++
      if (s.result === 'win') map[name].wins++
      if (s.result === 'loss') map[name].losses++
      const pnl = s.profitLossPercent ?? 0
      map[name].totalPnL += pnl
      map[name].bestTrade = Math.max(map[name].bestTrade, pnl)
      map[name].worstTrade = Math.min(map[name].worstTrade, pnl)
    }

    return Object.values(map)
      .map((s) => ({
        ...s,
        winRate: s.total > 0 ? (s.wins / s.total) * 100 : 0,
        avgPnL: s.total > 0 ? s.totalPnL / s.total : 0,
      }))
      .sort((a, b) => b.winRate - a.winRate)
  }, [closedSignals])

  // ── Timeframe breakdown ──
  const timeframeStats = useMemo((): TimeframeStats[] => {
    const map: Record<string, TimeframeStats> = {}

    for (const s of closedSignals) {
      const tf = s.timeframe ?? 'Unknown'
      if (!map[tf]) {
        map[tf] = {
          timeframe: tf,
          total: 0,
          wins: 0,
          losses: 0,
          winRate: 0,
          totalPnL: 0,
        }
      }
      map[tf].total++
      if (s.result === 'win') map[tf].wins++
      if (s.result === 'loss') map[tf].losses++
      map[tf].totalPnL += s.profitLossPercent ?? 0
    }

    const order = ['5m', '15m', '30m', '1h', '4h', '1d', '1w', 'Unknown']
    return Object.values(map)
      .map((tf) => ({
        ...tf,
        winRate: tf.total > 0 ? (tf.wins / tf.total) * 100 : 0,
      }))
      .sort((a, b) => order.indexOf(a.timeframe) - order.indexOf(b.timeframe))
  }, [closedSignals])

  // ── Asset breakdown ──
  const assetStats = useMemo((): AssetStats[] => {
    const map: Record<string, AssetStats> = {}

    for (const s of closedSignals) {
      if (!map[s.asset]) {
        map[s.asset] = {
          asset: s.asset,
          total: 0,
          wins: 0,
          losses: 0,
          winRate: 0,
          totalPnL: 0,
        }
      }
      map[s.asset].total++
      if (s.result === 'win') map[s.asset].wins++
      if (s.result === 'loss') map[s.asset].losses++
      map[s.asset].totalPnL += s.profitLossPercent ?? 0
    }

    return Object.values(map)
      .map((a) => ({
        ...a,
        winRate: a.total > 0 ? (a.wins / a.total) * 100 : 0,
      }))
      .sort((a, b) => b.winRate - a.winRate)
      .slice(0, 8)
  }, [closedSignals])

  // ── Overall stats ──
  const overall = useMemo(() => {
    const total = closedSignals.length
    const wins = closedSignals.filter((s) => s.result === 'win').length
    const losses = closedSignals.filter((s) => s.result === 'loss').length
    const totalPnL = closedSignals.reduce(
      (s, x) => s + (x.profitLossPercent ?? 0),
      0,
    )
    const winRate = total > 0 ? (wins / total) * 100 : 0
    const bestTrade = closedSignals.reduce(
      (best, s) => Math.max(best, s.profitLossPercent ?? 0),
      0,
    )
    const worstTrade = closedSignals.reduce(
      (worst, s) => Math.min(worst, s.profitLossPercent ?? 0),
      0,
    )

    // Best timeframe
    const bestTf = timeframeStats.length > 0 ? timeframeStats[0] : null
    // Best strategy
    const bestStrategy = strategyStats.length > 0 ? strategyStats[0] : null
    // Best asset
    const bestAsset = assetStats.length > 0 ? assetStats[0] : null

    return {
      total,
      wins,
      losses,
      winRate,
      totalPnL,
      bestTrade,
      worstTrade,
      bestTf,
      bestStrategy,
      bestAsset,
    }
  }, [closedSignals, timeframeStats, strategyStats, assetStats])

  if (closedSignals.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center py-20 text-slate-500"
      >
        <BarChart3 className="w-16 h-16 mb-4 opacity-20" />
        <h3 className="text-xl font-bold text-white mb-2">
          No Performance Data Yet
        </h3>
        <p className="text-sm text-center max-w-sm">
          Close your first signals with a result (Win/Loss/Breakeven) to unlock
          full strategy performance analytics with win rates and P&L breakdown.
        </p>
      </motion.div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950/20 to-slate-900 border border-emerald-900/30 p-6"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.08),transparent_60%)]" />
        <div className="relative flex items-center gap-3">
          <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">
              Strategy Performance
            </h2>
            <p className="text-slate-400 text-sm">
              {overall.total} closed trades · Win rate{' '}
              {overall.winRate.toFixed(1)}% · Total P&amp;L{' '}
              {overall.totalPnL >= 0 ? '+' : ''}
              {overall.totalPnL.toFixed(2)}%
            </p>
          </div>
        </div>
      </motion.div>

      {/* Top-level summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: 'Best Strategy',
            value: overall.bestStrategy?.name ?? '-',
            sub: overall.bestStrategy
              ? `${overall.bestStrategy.winRate.toFixed(0)}% win rate`
              : 'No data',
            icon: Trophy,
            color: 'text-amber-400',
            bg: 'bg-amber-500/10 border-amber-500/30',
          },
          {
            label: 'Best Timeframe',
            value: overall.bestTf?.timeframe ?? '-',
            sub: overall.bestTf
              ? `${overall.bestTf.winRate.toFixed(0)}% win rate`
              : 'No data',
            icon: Clock,
            color: 'text-blue-400',
            bg: 'bg-blue-500/10 border-blue-500/30',
          },
          {
            label: 'Best Asset',
            value: overall.bestAsset?.asset ?? '-',
            sub: overall.bestAsset
              ? `${overall.bestAsset.winRate.toFixed(0)}% win rate`
              : 'No data',
            icon: Star,
            color: 'text-purple-400',
            bg: 'bg-purple-500/10 border-purple-500/30',
          },
          {
            label: 'Best Trade',
            value: `+${overall.bestTrade.toFixed(1)}%`,
            sub: `Worst: ${overall.worstTrade.toFixed(1)}%`,
            icon: Flame,
            color: 'text-emerald-400',
            bg: 'bg-emerald-500/10 border-emerald-500/30',
          },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`p-4 rounded-xl border ${card.bg}`}
          >
            <div className={`flex items-center gap-2 ${card.color} mb-2`}>
              <card.icon className="w-4 h-4" />
              <span className="text-xs font-medium">{card.label}</span>
            </div>
            <p className="text-lg font-bold text-white leading-tight">
              {card.value}
            </p>
            <p className="text-xs text-slate-500 mt-1">{card.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Strategy Leaderboard */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="bg-slate-800/40 border border-slate-700/50 rounded-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 p-5 border-b border-slate-700/50">
          <Trophy className="w-5 h-5 text-amber-400" />
          <h3 className="font-bold text-white">Strategy Leaderboard</h3>
          <span className="text-xs text-slate-500 ml-auto">
            Ranked by win rate
          </span>
        </div>

        <div className="divide-y divide-slate-700/30">
          {strategyStats.map((s, i) => (
            <motion.div
              key={s.name}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.05 }}
              className="p-4 hover:bg-slate-700/20 transition-colors"
            >
              <div className="flex items-center gap-3 mb-2">
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 ${
                    i === 0
                      ? 'bg-amber-500/20 text-amber-400'
                      : i === 1
                        ? 'bg-slate-400/20 text-slate-300'
                        : i === 2
                          ? 'bg-orange-700/20 text-orange-400'
                          : 'bg-slate-700/50 text-slate-500'
                  }`}
                >
                  #{i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-white text-sm truncate">
                      {s.name}
                    </span>
                    {i === 0 && (
                      <span className="text-xs bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-full flex-shrink-0">
                        Best
                      </span>
                    )}
                  </div>
                  <WinRateBar value={s.winRate} />
                </div>
                <div className="text-right flex-shrink-0 ml-4">
                  <div
                    className={`text-sm font-bold ${s.totalPnL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}
                  >
                    {s.totalPnL >= 0 ? '+' : ''}
                    {s.totalPnL.toFixed(1)}%
                  </div>
                  <div className="text-xs text-slate-500">{s.total} trades</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-2 ml-10">
                <div className="text-center p-1.5 rounded-lg bg-slate-700/30">
                  <div className="text-xs text-slate-500">Wins</div>
                  <div className="text-sm font-bold text-emerald-400">
                    {s.wins}
                  </div>
                </div>
                <div className="text-center p-1.5 rounded-lg bg-slate-700/30">
                  <div className="text-xs text-slate-500">Losses</div>
                  <div className="text-sm font-bold text-red-400">
                    {s.losses}
                  </div>
                </div>
                <div className="text-center p-1.5 rounded-lg bg-slate-700/30">
                  <div className="text-xs text-slate-500">Avg P&amp;L</div>
                  <div
                    className={`text-sm font-bold ${s.avgPnL >= 0 ? 'text-teal-400' : 'text-red-400'}`}
                  >
                    {s.avgPnL >= 0 ? '+' : ''}
                    {s.avgPnL.toFixed(1)}%
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Timeframe Performance */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-slate-800/40 border border-slate-700/50 rounded-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 p-5 border-b border-slate-700/50">
          <Clock className="w-5 h-5 text-blue-400" />
          <h3 className="font-bold text-white">Performance by Timeframe</h3>
          <span className="text-xs text-slate-500 ml-auto">
            15m · 30m · 1h · 4h · Daily
          </span>
        </div>

        {timeframeStats.length === 0 ? (
          <p className="text-slate-500 text-sm p-5">No timeframe data yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
            {timeframeStats.map((tf, i) => (
              <motion.div
                key={tf.timeframe}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.35 + i * 0.05 }}
                className="p-4 rounded-xl bg-slate-700/30 border border-slate-600/30"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-blue-400" />
                    <span className="font-bold text-white">{tf.timeframe}</span>
                    {tf.winRate ===
                      Math.max(...timeframeStats.map((t) => t.winRate)) &&
                      timeframeStats.length > 1 && (
                        <span className="text-xs bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded-full">
                          Best
                        </span>
                      )}
                  </div>
                  <span className="text-xs text-slate-500">
                    {tf.total} trades
                  </span>
                </div>
                <WinRateBar value={tf.winRate} />
                <div className="flex justify-between mt-3 text-xs">
                  <span className="text-emerald-400">{tf.wins}W</span>
                  <span
                    className={
                      tf.totalPnL >= 0 ? 'text-teal-400' : 'text-red-400'
                    }
                  >
                    {tf.totalPnL >= 0 ? '+' : ''}
                    {tf.totalPnL.toFixed(1)}% P&amp;L
                  </span>
                  <span className="text-red-400">{tf.losses}L</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Asset Performance */}
      {assetStats.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-slate-800/40 border border-slate-700/50 rounded-2xl overflow-hidden"
        >
          <div className="flex items-center gap-3 p-5 border-b border-slate-700/50">
            <Target className="w-5 h-5 text-purple-400" />
            <h3 className="font-bold text-white">Performance by Asset</h3>
            <span className="text-xs text-slate-500 ml-auto">Top 8 assets</span>
          </div>

          <div className="divide-y divide-slate-700/30">
            {assetStats.map((a, i) => (
              <div
                key={a.asset}
                className="flex items-center gap-4 p-4 hover:bg-slate-700/20 transition-colors"
              >
                <span className="text-xs font-bold text-slate-500 w-5">
                  #{i + 1}
                </span>
                <div className="w-16 font-bold text-white text-sm">
                  {a.asset}
                </div>
                <div className="flex-1">
                  <WinRateBar value={a.winRate} />
                </div>
                <div className="text-right">
                  <div
                    className={`text-sm font-bold ${a.totalPnL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}
                  >
                    {a.totalPnL >= 0 ? '+' : ''}
                    {a.totalPnL.toFixed(1)}%
                  </div>
                  <div className="text-xs text-slate-500">{a.total} trades</div>
                </div>
                <div className="flex gap-2 text-xs">
                  <span className="text-emerald-400">{a.wins}W</span>
                  <span className="text-red-400">{a.losses}L</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Direction comparison */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        {(['long', 'short'] as const).map((dir) => {
          const dirSignals = closedSignals.filter((s) => s.direction === dir)
          const wins = dirSignals.filter((s) => s.result === 'win').length
          // const losses = dirSignals.filter((s) => s.result === 'loss').length
          const pnl = dirSignals.reduce(
            (s, x) => s + (x.profitLossPercent ?? 0),
            0,
          )
          const wr =
            dirSignals.length > 0 ? (wins / dirSignals.length) * 100 : 0
          const isLong = dir === 'long'

          return (
            <div
              key={dir}
              className={`p-5 rounded-2xl border ${
                isLong
                  ? 'bg-emerald-500/5 border-emerald-500/20'
                  : 'bg-red-500/5 border-red-500/20'
              }`}
            >
              <div className="flex items-center gap-2 mb-3">
                {isLong ? (
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                ) : (
                  <TrendingDown className="w-5 h-5 text-red-400" />
                )}
                <span
                  className={`font-bold ${isLong ? 'text-emerald-400' : 'text-red-400'}`}
                >
                  {dir.toUpperCase()} Positions
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <div className="text-xl font-black text-white">
                    {dirSignals.length}
                  </div>
                  <div className="text-xs text-slate-500">Trades</div>
                </div>
                <div>
                  <div
                    className={`text-xl font-black ${wr >= 50 ? 'text-emerald-400' : 'text-red-400'}`}
                  >
                    {wr.toFixed(0)}%
                  </div>
                  <div className="text-xs text-slate-500">Win Rate</div>
                </div>
                <div>
                  <div
                    className={`text-xl font-black ${pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}
                  >
                    {pnl >= 0 ? '+' : ''}
                    {pnl.toFixed(1)}%
                  </div>
                  <div className="text-xs text-slate-500">Total P&amp;L</div>
                </div>
              </div>
              <div className="mt-3">
                <WinRateBar value={wr} />
              </div>
            </div>
          )
        })}
      </motion.div>
    </div>
  )
}
