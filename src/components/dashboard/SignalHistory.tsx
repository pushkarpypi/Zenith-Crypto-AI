import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  Filter,
  ChevronDown,
  CheckCircle,
  XCircle,
  MinusCircle,
  Clock,
  Target,
  Shield,
  BarChart3,
  Percent,
  Trophy,
  Flame,
  Search,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import type { Signals } from '@/server/lib/db.types'

interface SignalHistoryProps {
  signals: Signals[]
}

type FilterStatus = 'all' | 'active' | 'closed'
type FilterResult = 'all' | 'win' | 'loss' | 'breakeven'
type FilterDirection = 'all' | 'long' | 'short'
type SortBy = 'date' | 'pnl' | 'asset'

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatPrice(price: number | null) {
  if (price === null) return '-'
  return price.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 8,
  })
}

function HistoryCard({
  signal,
  isExpanded,
  onToggle,
}: {
  signal: Signals
  isExpanded: boolean
  onToggle: () => void
}) {
  const isLong = signal.direction === 'long'
  const isClosed = signal.status === 'closed'

  const getResultIcon = () => {
    if (!isClosed) return <Clock className="w-4 h-4 text-blue-400" />
    if (signal.result === 'win')
      return <CheckCircle className="w-4 h-4 text-teal-400" />
    if (signal.result === 'loss')
      return <XCircle className="w-4 h-4 text-red-400" />
    return <MinusCircle className="w-4 h-4 text-slate-400" />
  }

  const getResultBg = () => {
    if (!isClosed) return 'bg-blue-500/10 border-blue-500/30'
    if (signal.result === 'win') return 'bg-teal-500/10 border-teal-500/30'
    if (signal.result === 'loss') return 'bg-red-500/10 border-red-500/30'
    return 'bg-slate-500/10 border-slate-500/30'
  }

  const getPnLColor = () => {
    if (!signal.profitLossPercent) return 'text-slate-400'
    return signal.profitLossPercent >= 0 ? 'text-teal-400' : 'text-red-400'
  }

  return (
    <Collapsible open={isExpanded} onOpenChange={onToggle}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-xl border transition-all ${getResultBg()}`}
      >
        <CollapsibleTrigger asChild>
          <button className="w-full p-4 flex items-center justify-between gap-4 text-left hover:bg-white/5 transition-colors rounded-xl">
            <div className="flex items-center gap-3">
              {/* Direction icon */}
              <div
                className={`p-2 rounded-lg ${isLong ? 'bg-teal-500/20' : 'bg-red-500/20'}`}
              >
                {isLong ? (
                  <TrendingUp className="w-4 h-4 text-teal-400" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-400" />
                )}
              </div>

              {/* Asset & Direction */}
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="font-bold text-white"
                    style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                  >
                    {signal.asset}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                      isLong
                        ? 'bg-teal-500/20 text-teal-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {signal.direction.toUpperCase()}
                  </span>
                  {signal.leverage && signal.leverage > 1 && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 text-xs">
                      {signal.leverage}x
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {formatDate(signal.$createdAt)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Result */}
              <div className="flex items-center gap-2">
                {getResultIcon()}
                <span className={`font-medium ${getPnLColor()}`}>
                  {isClosed && signal.profitLossPercent !== null
                    ? `${signal.profitLossPercent >= 0 ? '+' : ''}${signal.profitLossPercent}%`
                    : isClosed
                      ? signal.result?.toUpperCase()
                      : 'ACTIVE'}
                </span>
              </div>

              <ChevronDown
                className={`w-4 h-4 text-slate-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
              />
            </div>
          </button>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="px-4 pb-4 space-y-3 border-t border-slate-700/30 pt-3">
            {/* Price levels */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <div className="p-2 rounded-lg bg-slate-800/50">
                <div className="flex items-center gap-1 text-xs text-slate-500 mb-1">
                  <Target className="w-3 h-3" />
                  Entry
                </div>
                <p className="text-white font-medium text-sm">
                  ${formatPrice(signal.entryPrice)}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-slate-800/50">
                <div className="flex items-center gap-1 text-xs text-red-400 mb-1">
                  <Shield className="w-3 h-3" />
                  Stop Loss
                </div>
                <p className="text-white font-medium text-sm">
                  ${formatPrice(signal.stopLoss)}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-slate-800/50">
                <div className="flex items-center gap-1 text-xs text-teal-400 mb-1">
                  <Target className="w-3 h-3" />
                  TP 1
                </div>
                <p className="text-white font-medium text-sm">
                  ${formatPrice(signal.takeProfit1)}
                </p>
              </div>
              {signal.takeProfit2 && (
                <div className="p-2 rounded-lg bg-slate-800/50">
                  <div className="flex items-center gap-1 text-xs text-teal-400 mb-1">
                    <Target className="w-3 h-3" />
                    TP 2
                  </div>
                  <p className="text-white font-medium text-sm">
                    ${formatPrice(signal.takeProfit2)}
                  </p>
                </div>
              )}
            </div>

            {/* Rationale */}
            {signal.rationale && (
              <div className="p-3 rounded-lg bg-slate-800/30">
                <p className="text-sm text-slate-400">{signal.rationale}</p>
              </div>
            )}

            {/* Meta info */}
            <div className="flex flex-wrap gap-2">
              {signal.timeframe && (
                <span className="px-2 py-1 rounded bg-slate-700/50 text-slate-400 text-xs">
                  ⏱️ {signal.timeframe}
                </span>
              )}
              {signal.riskLevel && (
                <span
                  className={`px-2 py-1 rounded text-xs ${
                    signal.riskLevel === 'low'
                      ? 'bg-teal-500/20 text-teal-400'
                      : signal.riskLevel === 'medium'
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-red-500/20 text-red-400'
                  }`}
                >
                  {signal.riskLevel.toUpperCase()} RISK
                </span>
              )}
              {signal.tags?.map((tag, i) => (
                <span
                  key={i}
                  className="px-2 py-1 rounded bg-slate-700/50 text-slate-400 text-xs"
                >
                  #{tag}
                </span>
              ))}
              {signal.closedAt && (
                <span className="px-2 py-1 rounded bg-slate-700/50 text-slate-400 text-xs">
                  Closed: {formatDate(signal.closedAt)}
                </span>
              )}
            </div>
          </div>
        </CollapsibleContent>
      </motion.div>
    </Collapsible>
  )
}

export function SignalHistory({ signals }: SignalHistoryProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')
  const [filterResult, setFilterResult] = useState<FilterResult>('all')
  const [filterDirection, setFilterDirection] = useState<FilterDirection>('all')
  const [sortBy, setSortBy] = useState<SortBy>('date')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  // Calculate analytics
  const analytics = useMemo(() => {
    const closedSignals = signals.filter((s) => s.status === 'closed')
    const wins = closedSignals.filter((s) => s.result === 'win')
    const losses = closedSignals.filter((s) => s.result === 'loss')

    const totalPnL = closedSignals.reduce(
      (sum, s) => sum + (s.profitLossPercent || 0),
      0,
    )
    const avgWin =
      wins.length > 0
        ? wins.reduce((sum, s) => sum + (s.profitLossPercent || 0), 0) /
          wins.length
        : 0
    const avgLoss =
      losses.length > 0
        ? losses.reduce((sum, s) => sum + (s.profitLossPercent || 0), 0) /
          losses.length
        : 0

    // Calculate win streak
    let currentStreak = 0
    let maxStreak = 0
    for (const signal of closedSignals.sort(
      (a, b) =>
        new Date(b.$createdAt).getTime() - new Date(a.$createdAt).getTime(),
    )) {
      if (signal.result === 'win') {
        currentStreak++
        maxStreak = Math.max(maxStreak, currentStreak)
      } else {
        currentStreak = 0
      }
    }

    // Asset breakdown
    const assetStats: Record<
      string,
      { wins: number; losses: number; pnl: number }
    > = {}
    closedSignals.forEach((s) => {
      if (!assetStats[s.asset]) {
        assetStats[s.asset] = { wins: 0, losses: 0, pnl: 0 }
      }
      if (s.result === 'win') assetStats[s.asset].wins++
      if (s.result === 'loss') assetStats[s.asset].losses++
      assetStats[s.asset].pnl += s.profitLossPercent || 0
    })

    const topAsset = Object.entries(assetStats).sort(
      (a, b) => b[1].pnl - a[1].pnl,
    )[0]

    return {
      totalSignals: signals.length,
      closedSignals: closedSignals.length,
      activeSignals: signals.filter((s) => s.status === 'active').length,
      wins: wins.length,
      losses: losses.length,
      winRate:
        closedSignals.length > 0
          ? (wins.length / closedSignals.length) * 100
          : 0,
      totalPnL,
      avgWin,
      avgLoss,
      maxStreak,
      topAsset: topAsset ? { asset: topAsset[0], ...topAsset[1] } : null,
    }
  }, [signals])

  // Filter and sort signals
  const filteredSignals = useMemo(() => {
    let result = [...signals]

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (s) =>
          s.asset.toLowerCase().includes(query) ||
          s.rationale?.toLowerCase().includes(query) ||
          s.tags?.some((t) => t.toLowerCase().includes(query)),
      )
    }

    // Status filter
    if (filterStatus !== 'all') {
      result = result.filter((s) => s.status === filterStatus)
    }

    // Result filter
    if (filterResult !== 'all') {
      result = result.filter((s) => s.result === filterResult)
    }

    // Direction filter
    if (filterDirection !== 'all') {
      result = result.filter((s) => s.direction === filterDirection)
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'date') {
        return (
          new Date(b.$createdAt).getTime() - new Date(a.$createdAt).getTime()
        )
      }
      if (sortBy === 'pnl') {
        return (b.profitLossPercent || 0) - (a.profitLossPercent || 0)
      }
      if (sortBy === 'asset') {
        return a.asset.localeCompare(b.asset)
      }
      return 0
    })

    return result
  }, [
    signals,
    searchQuery,
    filterStatus,
    filterResult,
    filterDirection,
    sortBy,
  ])

  return (
    <div className="space-y-6">
      {/* Analytics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-4 rounded-xl bg-gradient-to-br from-teal-500/20 to-cyan-500/10 border border-teal-500/30"
        >
          <div className="flex items-center gap-2 text-teal-400 mb-2">
            <Trophy className="w-4 h-4" />
            <span className="text-xs font-medium">Win Rate</span>
          </div>
          <p
            className="text-2xl font-bold text-white"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            {analytics.winRate.toFixed(1)}%
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {analytics.wins}W / {analytics.losses}L
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={`p-4 rounded-xl border ${
            analytics.totalPnL >= 0
              ? 'bg-gradient-to-br from-green-500/20 to-emerald-500/10 border-green-500/30'
              : 'bg-gradient-to-br from-red-500/20 to-rose-500/10 border-red-500/30'
          }`}
        >
          <div
            className={`flex items-center gap-2 mb-2 ${analytics.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}
          >
            <Percent className="w-4 h-4" />
            <span className="text-xs font-medium">Total P&L</span>
          </div>
          <p
            className="text-2xl font-bold text-white"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            {analytics.totalPnL >= 0 ? '+' : ''}
            {analytics.totalPnL.toFixed(2)}%
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {analytics.closedSignals} closed trades
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="p-4 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/30"
        >
          <div className="flex items-center gap-2 text-amber-400 mb-2">
            <Flame className="w-4 h-4" />
            <span className="text-xs font-medium">Best Streak</span>
          </div>
          <p
            className="text-2xl font-bold text-white"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            {analytics.maxStreak} wins
          </p>
          <p className="text-xs text-slate-500 mt-1">Consecutive wins</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="p-4 rounded-xl bg-gradient-to-br from-purple-500/20 to-violet-500/10 border border-purple-500/30"
        >
          <div className="flex items-center gap-2 text-purple-400 mb-2">
            <BarChart3 className="w-4 h-4" />
            <span className="text-xs font-medium">Top Asset</span>
          </div>
          <p
            className="text-2xl font-bold text-white"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            {analytics.topAsset?.asset || '-'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {analytics.topAsset
              ? `+${analytics.topAsset.pnl.toFixed(1)}% P&L`
              : 'No data'}
          </p>
        </motion.div>
      </div>

      {/* Avg Win/Loss */}
      <div className="grid grid-cols-2 gap-4">
        <div className="p-3 rounded-xl bg-slate-800/30 border border-slate-700/50">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Avg Win</span>
            <span className="text-teal-400 font-medium">
              +{analytics.avgWin.toFixed(2)}%
            </span>
          </div>
        </div>
        <div className="p-3 rounded-xl bg-slate-800/30 border border-slate-700/50">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Avg Loss</span>
            <span className="text-red-400 font-medium">
              {analytics.avgLoss.toFixed(2)}%
            </span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/50 space-y-4">
        <div className="flex items-center gap-2 text-slate-400">
          <Filter className="w-4 h-4" />
          <span className="text-sm font-medium">Filters</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {/* Search */}
          <div className="col-span-2 md:col-span-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-slate-700/50 border-slate-600 text-white"
            />
          </div>

          {/* Status */}
          <Select
            value={filterStatus}
            onValueChange={(v) => setFilterStatus(v as FilterStatus)}
          >
            <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-700">
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>

          {/* Result */}
          <Select
            value={filterResult}
            onValueChange={(v) => setFilterResult(v as FilterResult)}
          >
            <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
              <SelectValue placeholder="Result" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-700">
              <SelectItem value="all">All Results</SelectItem>
              <SelectItem value="win">Wins</SelectItem>
              <SelectItem value="loss">Losses</SelectItem>
              <SelectItem value="breakeven">Breakeven</SelectItem>
            </SelectContent>
          </Select>

          {/* Direction */}
          <Select
            value={filterDirection}
            onValueChange={(v) => setFilterDirection(v as FilterDirection)}
          >
            <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
              <SelectValue placeholder="Direction" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-700">
              <SelectItem value="all">All Directions</SelectItem>
              <SelectItem value="long">Long</SelectItem>
              <SelectItem value="short">Short</SelectItem>
            </SelectContent>
          </Select>

          {/* Sort */}
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortBy)}>
            <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-700">
              <SelectItem value="date">Date (Newest)</SelectItem>
              <SelectItem value="pnl">P&L (Highest)</SelectItem>
              <SelectItem value="asset">Asset (A-Z)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Showing {filteredSignals.length} of {signals.length} signals
        </p>
        {(filterStatus !== 'all' ||
          filterResult !== 'all' ||
          filterDirection !== 'all' ||
          searchQuery) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setFilterStatus('all')
              setFilterResult('all')
              setFilterDirection('all')
              setSearchQuery('')
            }}
            className="text-slate-400 hover:text-white"
          >
            Clear filters
          </Button>
        )}
      </div>

      {/* Signal list */}
      <div className="space-y-2">
        <AnimatePresence mode="popLayout">
          {filteredSignals.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">
                No signals found
              </h3>
              <p className="text-slate-400">Try adjusting your filters</p>
            </motion.div>
          ) : (
            filteredSignals.map((signal) => (
              <HistoryCard
                key={signal.$id}
                signal={signal}
                isExpanded={expandedId === signal.$id}
                onToggle={() =>
                  setExpandedId(expandedId === signal.$id ? null : signal.$id)
                }
              />
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
