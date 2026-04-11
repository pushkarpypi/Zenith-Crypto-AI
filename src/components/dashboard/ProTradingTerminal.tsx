import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  TrendingUp,
  TrendingDown,
  BarChart2,
  X,
  Bot,
  Target,
  AlertTriangle,
  Zap,
  RotateCcw,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  RefreshCw,
  Activity,
  ChevronDown,
  ChevronUp,
  Shield,
  Layers,
  Send,
  CheckCircle2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import {
  getWalletFn,
  openPositionFn,
  closePositionFn,
  resetWalletFn,
  analyzeTradeHistoryFn,
  type MockWallet,
  type TradeAnalysis,
} from '@/server/functions/paper-trading'
import { getPopularTickersFn } from '@/server/functions/binance'
import {
  generateAdvancedSignalFn,
  type AdvancedSignal,
} from '@/server/functions/advanced-signals'
import { sendSignalAlertFn } from '@/server/functions/telegram'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Ticker {
  symbol: string
  name: string
  icon: string
  price: number
  priceFormatted: string
  change24h: number
  high24h: number
  low24h: number
  volume: number
}

type OrderType = 'market' | 'limit' | 'stop_limit'
type TradeMode = 'terminal' | 'signals' | 'analysis'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n: number, d = 2) =>
  n.toLocaleString('en-US', {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  })

const fmtPct = (n: number) => `${n >= 0 ? '+' : ''}${fmt(n)}%`

const TYPE_LABELS: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  futures_long: {
    label: 'Futures Long',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/15 border-emerald-500/30',
  },
  futures_short: {
    label: 'Futures Short',
    color: 'text-red-400',
    bg: 'bg-red-500/15 border-red-500/30',
  },
  options_call: {
    label: 'Call Option',
    color: 'text-blue-400',
    bg: 'bg-blue-500/15 border-blue-500/30',
  },
  options_put: {
    label: 'Put Option',
    color: 'text-orange-400',
    bg: 'bg-orange-500/15 border-orange-500/30',
  },
  bull_spread: {
    label: 'Bull Spread',
    color: 'text-teal-400',
    bg: 'bg-teal-500/15 border-teal-500/30',
  },
  bear_spread: {
    label: 'Bear Spread',
    color: 'text-rose-400',
    bg: 'bg-rose-500/15 border-rose-500/30',
  },
  hedge: {
    label: 'Hedge',
    color: 'text-violet-400',
    bg: 'bg-violet-500/15 border-violet-500/30',
  },
  spot: {
    label: 'Spot',
    color: 'text-amber-400',
    bg: 'bg-amber-500/15 border-amber-500/30',
  },
}


// ─── Confidence Ring ──────────────────────────────────────────────────────────

function ConfidenceRing({
  value,
  label,
  color,
}: {
  value: number
  label: string
  color: string
}) {
  const r = 28
  const circ = 2 * Math.PI * r
  const dash = (value / 100) * circ
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="72" height="72" className="-rotate-90">
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke="#1e293b"
          strokeWidth="5"
        />
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeDasharray={`${dash} ${circ - dash}`}
          strokeLinecap="round"
        />
      </svg>
      <div className="-mt-14 flex flex-col items-center">
        <span className="text-lg font-black" style={{ color }}>
          {value}
        </span>
        <span className="text-[10px] text-slate-500 uppercase tracking-wide">
          {label}
        </span>
      </div>
      <div />
    </div>
  )
}

// ─── Signal Type Selector ─────────────────────────────────────────────────────

const SIGNAL_TYPES: {
  value: string
  label: string
  icon: string
  desc: string
}[] = [
  {
    value: 'ai_best',
    label: 'AI Best Pick',
    icon: '🤖',
    desc: 'AI selects optimal strategy',
  },
  {
    value: 'futures_long',
    label: 'Futures Long',
    icon: '📈',
    desc: 'Leveraged buy position',
  },
  {
    value: 'futures_short',
    label: 'Futures Short',
    icon: '📉',
    desc: 'Leveraged sell position',
  },
  {
    value: 'options_call',
    label: 'Call Option',
    icon: '☎️',
    desc: 'Right to buy at strike',
  },
  {
    value: 'options_put',
    label: 'Put Option',
    icon: '🔻',
    desc: 'Right to sell at strike',
  },
  {
    value: 'bull_spread',
    label: 'Bull Spread',
    icon: '🐂',
    desc: 'Buy call, sell higher call',
  },
  {
    value: 'bear_spread',
    label: 'Bear Spread',
    icon: '🐻',
    desc: 'Buy put, sell lower put',
  },
  {
    value: 'hedge',
    label: 'Hedge',
    icon: '🛡️',
    desc: 'Reduce risk with counter position',
  },
  {
    value: 'spot',
    label: 'Spot Buy/Sell',
    icon: '💰',
    desc: 'No leverage, direct trade',
  },
]

const ASSETS = [
  { symbol: 'BTC', name: 'Bitcoin' },
  { symbol: 'ETH', name: 'Ethereum' },
  { symbol: 'SOL', name: 'Solana' },
  { symbol: 'BNB', name: 'BNB' },
  { symbol: 'XRP', name: 'XRP' },
  { symbol: 'ADA', name: 'Cardano' },
  { symbol: 'AVAX', name: 'Avalanche' },
  { symbol: 'LINK', name: 'Chainlink' },
  { symbol: 'DOGE', name: 'Dogecoin' },
  { symbol: 'DOT', name: 'Polkadot' },
  { symbol: 'MATIC', name: 'Polygon' },
  { symbol: 'LTC', name: 'Litecoin' },
]

const TIMEFRAMES = ['5m', '15m', '1h', '4h', '1d']

// ─── Advanced Signal Card ─────────────────────────────────────────────────────

function SignalCard({
  signal,
  onTrade,
  onTelegram,
}: {
  signal: AdvancedSignal
  onTrade: (sig: AdvancedSignal) => void
  onTelegram: (sig: AdvancedSignal) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const meta = TYPE_LABELS[signal.type] ?? TYPE_LABELS.spot
  const confColor =
    signal.confidence >= 70
      ? '#10b981'
      : signal.confidence >= 55
        ? '#f59e0b'
        : '#ef4444'
  const winColor =
    signal.winProbability >= 70
      ? '#10b981'
      : signal.winProbability >= 60
        ? '#f59e0b'
        : '#ef4444'

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border ${meta.bg} overflow-hidden`}
    >
      {/* Header */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="font-black text-white text-lg">
                {signal.asset}/USDT
              </span>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-full border ${meta.bg} ${meta.color}`}
              >
                {meta.label}
              </span>
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  signal.direction === 'long'
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : signal.direction === 'short'
                      ? 'bg-red-500/20 text-red-400'
                      : 'bg-slate-700 text-slate-400'
                }`}
              >
                {signal.direction.toUpperCase()}
              </span>
              <span className="text-xs text-slate-500">{signal.timeframe}</span>
            </div>
            <p className="text-xs font-semibold text-slate-300">
              {signal.strategy}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {signal.marketCondition} · Expected: {signal.expectedMove}
            </p>
          </div>

          {/* Rings */}
          <div className="flex gap-3 flex-shrink-0">
            <ConfidenceRing
              value={signal.confidence}
              label="Conf"
              color={confColor}
            />
            <ConfidenceRing
              value={signal.winProbability}
              label="Win%"
              color={winColor}
            />
          </div>
        </div>

        {/* Price levels */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
          <div className="bg-slate-800/60 rounded-xl p-2.5">
            <div className="text-xs text-slate-500 mb-0.5">Entry</div>
            <div className="text-white font-bold text-sm">
              ${fmt(signal.entryPrice, signal.entryPrice < 1 ? 5 : 2)}
            </div>
          </div>
          <div className="bg-red-950/40 rounded-xl p-2.5">
            <div className="text-xs text-red-400 mb-0.5">Stop Loss</div>
            <div className="text-white font-bold text-sm">
              ${fmt(signal.stopLoss, signal.stopLoss < 1 ? 5 : 2)}
            </div>
          </div>
          <div className="bg-emerald-950/40 rounded-xl p-2.5">
            <div className="text-xs text-emerald-400 mb-0.5">TP1</div>
            <div className="text-white font-bold text-sm">
              ${fmt(signal.takeProfit1, signal.takeProfit1 < 1 ? 5 : 2)}
            </div>
          </div>
          {signal.takeProfit2 && (
            <div className="bg-emerald-950/40 rounded-xl p-2.5">
              <div className="text-xs text-emerald-400 mb-0.5">TP2</div>
              <div className="text-white font-bold text-sm">
                ${fmt(signal.takeProfit2, signal.takeProfit2 < 1 ? 5 : 2)}
              </div>
            </div>
          )}
        </div>

        {/* Options / Spread details */}
        {(signal.strikePrice || signal.lowerStrike || signal.hedgeAsset) && (
          <div className="mt-3 p-3 rounded-xl bg-slate-800/40 border border-slate-700/30 text-xs">
            {signal.strikePrice && (
              <div className="text-slate-400">
                Strike:{' '}
                <span className="text-white">${fmt(signal.strikePrice)}</span> ·
                Expiry:{' '}
                <span className="text-white">{signal.expiry ?? 'N/A'}</span> ·
                Premium:{' '}
                <span className="text-amber-400">
                  ${signal.premium ?? 'N/A'}
                </span>
              </div>
            )}
            {signal.lowerStrike && (
              <div className="text-slate-400">
                Lower Strike:{' '}
                <span className="text-white">${fmt(signal.lowerStrike)}</span> ·
                Upper Strike:{' '}
                <span className="text-white">
                  ${fmt(signal.upperStrike ?? 0)}
                </span>
              </div>
            )}
            {signal.hedgeAsset && (
              <div className="text-slate-400">
                Hedge with:{' '}
                <span className="text-violet-400">{signal.hedgeAsset}</span> ·
                Direction:{' '}
                <span className="text-white">{signal.hedgeDirection}</span> ·
                Ratio: <span className="text-white">{signal.hedgeRatio}x</span>
              </div>
            )}
          </div>
        )}

        {/* R/R pill */}
        <div className="flex items-center gap-2 mt-3">
          <span className="text-xs bg-slate-700/60 px-2 py-1 rounded-full text-slate-300">
            R/R: {signal.riskRewardRatio.toFixed(1)}x
          </span>
          <span className="text-xs bg-slate-700/60 px-2 py-1 rounded-full text-slate-300">
            {signal.leverage}x Lev
          </span>
          <span
            className={`text-xs px-2 py-1 rounded-full ${
              signal.riskLevel === 'low'
                ? 'bg-emerald-500/20 text-emerald-400'
                : signal.riskLevel === 'medium'
                  ? 'bg-amber-500/20 text-amber-400'
                  : 'bg-red-500/20 text-red-400'
            }`}
          >
            {signal.riskLevel.toUpperCase()} RISK
          </span>
          <span className="ml-auto text-xs text-slate-600">
            {new Date(signal.generatedAt).toLocaleTimeString()}
          </span>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-3">
          <Button
            size="sm"
            onClick={() => onTrade(signal)}
            className={`flex-1 ${
              signal.direction === 'long'
                ? 'bg-emerald-500 hover:bg-emerald-400'
                : 'bg-red-500 hover:bg-red-400'
            } text-white text-xs`}
          >
            <Zap className="w-3 h-3 mr-1" />
            Practice Trade
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onTelegram(signal)}
            className="border-blue-500/40 text-blue-400 hover:bg-blue-500/10 text-xs"
          >
            <Send className="w-3 h-3 mr-1" />
            Telegram
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setExpanded(!expanded)}
            className="text-slate-400 hover:text-white"
          >
            {expanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Expanded analysis */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-slate-700/30"
          >
            <div className="p-4 space-y-3">
              <div>
                <div className="text-xs text-purple-400 font-semibold mb-1">
                  Strategy Details
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {signal.strategyDetails}
                </p>
              </div>
              <div>
                <div className="text-xs text-teal-400 font-semibold mb-1">
                  Full Analysis
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {signal.rationale}
                </p>
              </div>

              {/* Technical grid */}
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[
                  {
                    label: 'RSI',
                    value: signal.technicalIndicators.rsi.toFixed(1),
                    color:
                      signal.technicalIndicators.rsi > 70
                        ? 'text-red-400'
                        : signal.technicalIndicators.rsi < 30
                          ? 'text-emerald-400'
                          : 'text-white',
                  },
                  {
                    label: 'Trend',
                    value: signal.technicalIndicators.trend,
                    color:
                      signal.technicalIndicators.trend === 'bullish'
                        ? 'text-emerald-400'
                        : 'text-red-400',
                  },
                  {
                    label: 'Momentum',
                    value: signal.technicalIndicators.momentum,
                    color: 'text-amber-400',
                  },
                  {
                    label: 'MACD',
                    value: signal.technicalIndicators.macdSignal,
                    color:
                      signal.technicalIndicators.macdSignal === 'bullish'
                        ? 'text-emerald-400'
                        : 'text-red-400',
                  },
                  {
                    label: 'Support',
                    value: `$${fmt(signal.technicalIndicators.support, signal.technicalIndicators.support < 1 ? 4 : 0)}`,
                    color: 'text-teal-400',
                  },
                  {
                    label: 'Resistance',
                    value: `$${fmt(signal.technicalIndicators.resistance, signal.technicalIndicators.resistance < 1 ? 4 : 0)}`,
                    color: 'text-red-400',
                  },
                ].map(({ label, value, color }) => (
                  <div key={label} className="bg-slate-800/60 rounded-lg p-2">
                    <div className="text-slate-500">{label}</div>
                    <div className={`font-semibold capitalize ${color}`}>
                      {value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// ─── Trade Form ───────────────────────────────────────────────────────────────

function TradingTerminal({
  tickers,
  wallet,
  onRefresh,
}: {
  tickers: Ticker[]
  wallet: MockWallet
  onRefresh: () => void
}) {
  const [selectedAsset, setSelectedAsset] = useState<Ticker | null>(
    tickers[0] ?? null,
  )
  const [direction, setDirection] = useState<'long' | 'short'>('long')
  const [orderType, setOrderType] = useState<OrderType>('market')
  const [margin, setMargin] = useState('')
  const [leverage, setLeverage] = useState(5)
  const [sl, setSl] = useState('')
  const [tp, setTp] = useState('')
  const [limitPrice, setLimitPrice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const ticker = selectedAsset
  const price = ticker?.price || 0
  const marginNum = parseFloat(margin) || 0
  const notional = marginNum * leverage
  const entryPriceDisplay =
    orderType === 'market' ? price : parseFloat(limitPrice) || price

  const suggestSLTP = useCallback((dir: 'long' | 'short', p: number) => {
    const decimals = p < 1 ? 5 : 2
    setSl(fmt(dir === 'long' ? p * 0.97 : p * 1.03, decimals))
    setTp(fmt(dir === 'long' ? p * 1.05 : p * 0.95, decimals))
  }, [])

  const handleDirectionChange = (dir: 'long' | 'short') => {
    setDirection(dir)
    suggestSLTP(dir, price)
  }

  const pnlPreview = (() => {
    if (!marginNum || !sl || !tp) return null
    const entry = entryPriceDisplay
    const slNum = parseFloat(sl)
    const tpNum = parseFloat(tp)
    if (!slNum || !tpNum || !entry) return null
    const loss = Math.abs(((entry - slNum) / entry) * marginNum * leverage)
    const profit = Math.abs(((tpNum - entry) / entry) * marginNum * leverage)
    return { loss, profit, rr: profit / loss }
  })()

  const handleTrade = async () => {
    if (!ticker || !marginNum) {
      toast.error('Enter a margin amount')
      return
    }
    if (marginNum < 1) {
      toast.error('Minimum $1 margin')
      return
    }
    if (marginNum > wallet.balance) {
      toast.error(`Insufficient balance: $${fmt(wallet.balance)}`)
      return
    }
    setIsSubmitting(true)
    try {
      const entry =
        orderType === 'market' ? price : parseFloat(limitPrice) || price
      await openPositionFn({
        data: {
          asset: ticker.symbol,
          symbol: ticker.symbol + 'USDT',
          direction,
          entryPrice: entry,
          marginUsdt: marginNum,
          leverage,
          stopLoss: sl ? parseFloat(sl) : null,
          takeProfit: tp ? parseFloat(tp) : null,
        },
      })
      toast.success(
        `${direction === 'long' ? '📈 Long' : '📉 Short'} opened on ${ticker.symbol} @ $${fmt(entry)}`,
      )
      setMargin('')
      onRefresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Trade failed')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
      {/* Asset list */}
      <div className="xl:col-span-1 space-y-2">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-4 h-4 text-teal-400" />
          <span className="text-sm font-semibold text-slate-300">
            Live Market
          </span>
          <span className="ml-auto flex items-center gap-1 text-xs text-teal-400">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
            LIVE
          </span>
        </div>
        <div className="space-y-1.5 max-h-[480px] overflow-y-auto pr-1 scrollbar-thin">
          {tickers.map((t) => (
            <button
              key={t.symbol}
              onClick={() => {
                setSelectedAsset(t)
                suggestSLTP(direction, t.price)
              }}
              className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                selectedAsset?.symbol === t.symbol
                  ? 'bg-teal-500/15 border-teal-500/40 ring-1 ring-teal-500/20'
                  : 'bg-slate-800/50 border-slate-700/40 hover:border-slate-600 hover:bg-slate-800'
              }`}
            >
              <div>
                <div className="font-bold text-white text-sm">
                  {t.symbol}/USDT
                </div>
                <div className="text-xs text-slate-500">{t.name}</div>
              </div>
              <div className="text-right">
                <div className="font-bold text-white text-sm">
                  {t.priceFormatted}
                </div>
                <div
                  className={`text-xs font-semibold ${
                    t.change24h >= 0 ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {fmtPct(t.change24h)}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Trade form */}
      <div className="xl:col-span-2">
        {ticker ? (
          <div className="bg-slate-900/70 border border-slate-700/50 rounded-2xl p-5 space-y-4">
            {/* Asset header */}
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xl font-black text-white">
                  {ticker.symbol}/USDT
                </div>
                <div className="text-slate-400 text-sm">{ticker.name}</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-black text-white">
                  ${fmt(ticker.price, ticker.price < 1 ? 5 : 2)}
                </div>
                <div
                  className={`text-sm font-semibold ${
                    ticker.change24h >= 0 ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {fmtPct(ticker.change24h)} 24h
                </div>
              </div>
            </div>

            {/* 24h range */}
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span>L: ${fmt(ticker.low24h, ticker.low24h < 1 ? 4 : 2)}</span>
              <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-red-500 to-emerald-500 rounded-full"
                  style={{
                    width: `${((ticker.price - ticker.low24h) / (ticker.high24h - ticker.low24h || 1)) * 100}%`,
                  }}
                />
              </div>
              <span>H: ${fmt(ticker.high24h, ticker.high24h < 1 ? 4 : 2)}</span>
            </div>

            {/* Order type */}
            <div className="flex gap-1 bg-slate-800/60 p-1 rounded-xl">
              {(['market', 'limit', 'stop_limit'] as OrderType[]).map((ot) => (
                <button
                  key={ot}
                  onClick={() => setOrderType(ot)}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    orderType === ot
                      ? 'bg-teal-500 text-black'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {ot === 'stop_limit'
                    ? 'Stop-Limit'
                    : ot.charAt(0).toUpperCase() + ot.slice(1)}
                </button>
              ))}
            </div>

            {/* Direction */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleDirectionChange('long')}
                className={`py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                  direction === 'long'
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                <TrendingUp className="w-4 h-4" /> LONG / BUY
              </button>
              <button
                onClick={() => handleDirectionChange('short')}
                className={`py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                  direction === 'short'
                    ? 'bg-red-500 text-white shadow-lg shadow-red-500/25'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                <TrendingDown className="w-4 h-4" /> SHORT / SELL
              </button>
            </div>

            {/* Limit price if needed */}
            {orderType !== 'market' && (
              <div>
                <label className="text-xs text-slate-400 mb-1 block">
                  {orderType === 'limit' ? 'Limit Price' : 'Stop Price'} (USDT)
                </label>
                <Input
                  type="number"
                  placeholder={`e.g. ${fmt(ticker.price)}`}
                  value={limitPrice}
                  onChange={(e) => setLimitPrice(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>
            )}

            {/* Margin */}
            <div>
              <label className="text-xs text-slate-400 mb-1 block">
                Margin (USDT)
              </label>
              <div className="relative">
                <Input
                  type="number"
                  placeholder="e.g. 200"
                  value={margin}
                  onChange={(e) => setMargin(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-white pr-28"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
                  {[10, 25, 50, 100].map((pct) => (
                    <button
                      key={pct}
                      onClick={() =>
                        setMargin(fmt((wallet.balance * pct) / 100, 0))
                      }
                      className="text-xs bg-slate-700 hover:bg-teal-600 text-slate-300 hover:text-white px-1.5 py-0.5 rounded transition-colors"
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>
              {marginNum > 0 && (
                <div className="text-xs text-slate-500 mt-1">
                  Position: ${fmt(notional)} ({leverage}x) · Fee: ~$
                  {fmt(notional * 0.001, 3)}
                </div>
              )}
            </div>

            {/* Leverage */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs text-slate-400">Leverage</label>
                <span
                  className={`text-sm font-bold ${
                    leverage <= 5
                      ? 'text-emerald-400'
                      : leverage <= 20
                        ? 'text-amber-400'
                        : 'text-red-400'
                  }`}
                >
                  {leverage}x
                </span>
              </div>
              <div className="flex gap-1.5 mb-2 flex-wrap">
                {[1, 2, 3, 5, 10, 20, 50, 75, 100].map((l) => (
                  <button
                    key={l}
                    onClick={() => setLeverage(l)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      leverage === l
                        ? 'bg-teal-500 text-black'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {l}x
                  </button>
                ))}
              </div>
              <input
                type="range"
                min={1}
                max={100}
                value={leverage}
                onChange={(e) => setLeverage(parseInt(e.target.value))}
                className="w-full accent-teal-500 h-1.5"
              />
            </div>

            {/* SL / TP */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-red-400 text-xs mb-1 block flex items-center gap-1">
                  <Shield className="w-3 h-3" /> Stop Loss
                </label>
                <Input
                  type="number"
                  value={sl}
                  onChange={(e) => setSl(e.target.value)}
                  className="bg-slate-800 border-red-900/40 text-white"
                />
              </div>
              <div>
                <label className="text-emerald-400 text-xs mb-1 block flex items-center gap-1">
                  <Target className="w-3 h-3" /> Take Profit
                </label>
                <Input
                  type="number"
                  value={tp}
                  onChange={(e) => setTp(e.target.value)}
                  className="bg-slate-800 border-emerald-900/40 text-white"
                />
              </div>
            </div>

            {/* P&L Preview */}
            {pnlPreview && (
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-red-950/30 border border-red-900/30 rounded-xl p-3 text-center">
                  <div className="text-xs text-red-400 mb-1">Max Loss</div>
                  <div className="text-red-300 font-bold text-sm">
                    -${fmt(pnlPreview.loss)}
                  </div>
                </div>
                <div className="bg-emerald-950/30 border border-emerald-900/30 rounded-xl p-3 text-center">
                  <div className="text-xs text-emerald-400 mb-1">
                    Max Profit
                  </div>
                  <div className="text-emerald-300 font-bold text-sm">
                    +${fmt(pnlPreview.profit)}
                  </div>
                </div>
                <div className="bg-slate-800/50 border border-slate-700/30 rounded-xl p-3 text-center">
                  <div className="text-xs text-slate-400 mb-1">R/R Ratio</div>
                  <div
                    className={`font-bold text-sm ${
                      pnlPreview.rr >= 2
                        ? 'text-emerald-400'
                        : pnlPreview.rr >= 1.5
                          ? 'text-amber-400'
                          : 'text-red-400'
                    }`}
                  >
                    {pnlPreview.rr.toFixed(2)}x
                  </div>
                </div>
              </div>
            )}

            {/* Submit */}
            <Button
              onClick={handleTrade}
              disabled={isSubmitting || !marginNum}
              className={`w-full py-3.5 font-bold text-base rounded-xl ${
                direction === 'long'
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-white'
                  : 'bg-red-500 hover:bg-red-400 text-white'
              }`}
            >
              {isSubmitting ? (
                <RefreshCw className="w-4 h-4 animate-spin mr-2" />
              ) : direction === 'long' ? (
                <TrendingUp className="w-4 h-4 mr-2" />
              ) : (
                <TrendingDown className="w-4 h-4 mr-2" />
              )}
              {isSubmitting
                ? 'Placing Order...'
                : `${direction === 'long' ? 'BUY' : 'SELL'} ${ticker.symbol} — ${orderType.toUpperCase()}`}
            </Button>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-slate-500">
            Select an asset
          </div>
        )}
      </div>
    </div>
  )
}

// ─── AI Signals Panel ─────────────────────────────────────────────────────────

function AISignalsPanel({
  tickers: _tickers,
  onAutoTrade,
}: {
  tickers: Ticker[]
  onAutoTrade: (
    asset: string,
    direction: 'long' | 'short',
    margin: number,
    lev: number,
    sl: number,
    tp: number,
  ) => void
}) {
  const [selectedAsset, setSelectedAsset] = useState('BTC')
  const [signalType, setSignalType] = useState<string>('ai_best')
  const [timeframe, setTimeframe] = useState('1h')
  const [isGenerating, setIsGenerating] = useState(false)
  const [signal, setSignal] = useState<AdvancedSignal | null>(null)
  const [isSendingTelegram, setIsSendingTelegram] = useState(false)

  const generate = async () => {
    setIsGenerating(true)
    setSignal(null)
    try {
      const { signal: s } = await generateAdvancedSignalFn({
        data: {
          asset: selectedAsset,
          signalType: signalType as Parameters<
            typeof generateAdvancedSignalFn
          >[0]['data']['signalType'],
          timeframe: timeframe as '5m' | '15m' | '1h' | '4h' | '1d',
        },
      })
      setSignal(s)
      toast.success('AI signal generated!')
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to generate signal',
      )
    } finally {
      setIsGenerating(false)
    }
  }

  const handleTrade = (sig: AdvancedSignal) => {
    onAutoTrade(
      sig.asset,
      sig.direction === 'short' ? 'short' : 'long',
      100,
      sig.leverage,
      sig.stopLoss,
      sig.takeProfit1,
    )
    toast.info(`Trade parameters pre-filled in terminal!`)
  }

  const handleTelegram = async (sig: AdvancedSignal) => {
    if (isSendingTelegram) return
    setIsSendingTelegram(true)
    try {
      await sendSignalAlertFn({
        data: {
          signal: {
            asset: sig.asset,
            direction: sig.direction === 'neutral' ? 'long' : sig.direction,
            entryPrice: sig.entryPrice,
            stopLoss: sig.stopLoss,
            takeProfit1: sig.takeProfit1,
            takeProfit2: sig.takeProfit2,
            takeProfit3: sig.takeProfit3,
            leverage: sig.leverage,
            riskLevel: sig.riskLevel,
            timeframe: sig.timeframe,
            rationale: `[${sig.strategy}] ${sig.rationale}`,
          },
        },
      })
      toast.success('Signal sent to Telegram! 📱')
    } catch {
      toast.error('Telegram send failed')
    } finally {
      setIsSendingTelegram(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="bg-slate-800/50 rounded-2xl border border-slate-700/40 p-4">
        <div className="flex items-center gap-2 mb-4">
          <Bot className="w-5 h-5 text-purple-400" />
          <span className="font-bold text-white">AI Signal Generator</span>
          <span className="text-xs bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full ml-auto">
            Gemini 2.0
          </span>
        </div>

        {/* Asset */}
        <div className="mb-3">
          <label className="text-xs text-slate-400 mb-1.5 block">Asset</label>
          <div className="flex flex-wrap gap-1.5">
            {ASSETS.slice(0, 8).map((a) => (
              <button
                key={a.symbol}
                onClick={() => setSelectedAsset(a.symbol)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  selectedAsset === a.symbol
                    ? 'bg-purple-500 text-white'
                    : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                }`}
              >
                {a.symbol}
              </button>
            ))}
          </div>
        </div>

        {/* Signal Type */}
        <div className="mb-3">
          <label className="text-xs text-slate-400 mb-1.5 block">
            Strategy Type
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SIGNAL_TYPES.map((st) => (
              <button
                key={st.value}
                onClick={() => setSignalType(st.value)}
                className={`p-2 rounded-xl text-left border text-xs transition-all ${
                  signalType === st.value
                    ? 'bg-purple-500/20 border-purple-400 text-purple-300'
                    : 'bg-slate-800/60 border-slate-700/40 text-slate-400 hover:border-slate-600'
                }`}
              >
                <div className="text-base mb-0.5">{st.icon}</div>
                <div className="font-semibold text-white/90">{st.label}</div>
                <div className="text-[10px] text-slate-500 leading-tight">
                  {st.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Timeframe */}
        <div className="mb-4">
          <label className="text-xs text-slate-400 mb-1.5 block">
            Timeframe
          </label>
          <div className="flex gap-1.5">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  timeframe === tf
                    ? 'bg-purple-500 text-white'
                    : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        <Button
          onClick={generate}
          disabled={isGenerating}
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold py-3"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin mr-2" />
              Analyzing {selectedAsset} market data...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4 mr-2" />
              Generate {
                SIGNAL_TYPES.find((s) => s.value === signalType)?.label
              }{' '}
              Signal
            </>
          )}
        </Button>
      </div>

      {/* Signal result */}
      <AnimatePresence>
        {signal && (
          <SignalCard
            key={signal.id}
            signal={signal}
            onTrade={handleTrade}
            onTelegram={handleTelegram}
          />
        )}
      </AnimatePresence>

      {/* Info cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          {
            icon: '🎯',
            title: '70-80% Win Rate',
            desc: 'AI uses multi-indicator confluence for high-probability setups',
          },
          {
            icon: '📊',
            title: 'Real Binance Data',
            desc: 'Live prices, RSI, EMA, Bollinger Bands, MACD analysis',
          },
          {
            icon: '🛡️',
            title: 'Risk First',
            desc: 'Every signal includes SL, TP targets and R/R ratio calculation',
          },
        ].map((card) => (
          <div
            key={card.title}
            className="bg-slate-800/40 border border-slate-700/30 rounded-xl p-3"
          >
            <div className="text-2xl mb-1">{card.icon}</div>
            <div className="text-xs font-bold text-white mb-0.5">
              {card.title}
            </div>
            <div className="text-xs text-slate-500 leading-relaxed">
              {card.desc}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── AI Trade Coach ───────────────────────────────────────────────────────────

function AICoach({ wallet }: { wallet: MockWallet }) {
  const [analysis, setAnalysis] = useState<TradeAnalysis | null>(null)
  const [loading, setLoading] = useState(false)
  const [poweredBy, setPoweredBy] = useState('')

  const runAnalysis = async () => {
    if (wallet.tradesCount === 0 && wallet.openPositions.length === 0) {
      toast.info('Make some trades first!')
      return
    }
    setLoading(true)
    try {
      const allTrades = [
        ...wallet.openPositions.map((p) => ({
          asset: p.asset,
          direction: p.direction,
          entryPrice: p.entryPrice,
          closePrice: undefined as number | undefined,
          pnl: p.pnl,
          pnlPercent: p.pnlPercent,
          leverage: p.leverage,
          closeReason: undefined as string | undefined,
          openedAt: p.openedAt,
          closedAt: undefined as string | undefined,
        })),
        ...wallet.closedPositions.map((p) => ({
          asset: p.asset,
          direction: p.direction,
          entryPrice: p.entryPrice,
          closePrice: p.closePrice,
          pnl: p.pnl,
          pnlPercent: p.pnlPercent,
          leverage: p.leverage,
          closeReason: p.closeReason,
          openedAt: p.openedAt,
          closedAt: p.closedAt,
        })),
      ]
      const result = await analyzeTradeHistoryFn({
        data: {
          trades: allTrades,
          walletStats: {
            balance: wallet.balance,
            totalPnL: wallet.totalPnL,
            winRate: wallet.winRate,
            tradesCount: wallet.tradesCount,
          },
        },
      })
      setAnalysis(result.analysis)
      setPoweredBy(result.powered_by)
    } catch {
      toast.error('Analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const score = analysis?.overallScore ?? 0
  const scoreColor =
    score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#ef4444'

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-purple-950/40 to-slate-900 border border-purple-900/40 rounded-2xl p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-xl bg-purple-500/20">
            <Bot className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <div className="font-bold text-white">AI Trade Coach</div>
            <div className="text-xs text-purple-400">
              {poweredBy === 'grok'
                ? 'Powered by Grok xAI'
                : 'Performance analysis & feedback'}
            </div>
          </div>
          <Button
            onClick={runAnalysis}
            disabled={loading}
            size="sm"
            className="ml-auto bg-purple-600 hover:bg-purple-500 text-white"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Zap className="w-4 h-4" />
            )}
            {loading ? ' Analyzing...' : ' Run Analysis'}
          </Button>
        </div>

        {!analysis && !loading && (
          <div className="text-center py-8 text-slate-500">
            <Bot className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">
              Make trades then run analysis to get personalized coaching
            </p>
          </div>
        )}

        {analysis && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {/* Score */}
            <div className="flex items-center gap-5">
              <div className="relative flex-shrink-0">
                <svg width="88" height="88" className="-rotate-90">
                  <circle
                    cx="44"
                    cy="44"
                    r="36"
                    fill="none"
                    stroke="#1e293b"
                    strokeWidth="6"
                  />
                  <circle
                    cx="44"
                    cy="44"
                    r="36"
                    fill="none"
                    stroke={scoreColor}
                    strokeWidth="6"
                    strokeDasharray={`${(score / 100) * 226} 226`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span
                    className="text-2xl font-black"
                    style={{ color: scoreColor }}
                  >
                    {score}
                  </span>
                  <span className="text-xs text-slate-500">/100</span>
                </div>
              </div>
              <div className="flex-1">
                <div className="font-bold text-white mb-1">Trading Score</div>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {analysis.performanceSummary}
                </p>
              </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-emerald-950/30 border border-emerald-900/30 rounded-xl p-3">
                <div className="text-emerald-400 text-xs font-bold mb-2 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Strengths
                </div>
                {analysis.strengths.map((s, i) => (
                  <div
                    key={i}
                    className="text-sm text-slate-300 flex gap-1.5 mb-1"
                  >
                    <span className="text-emerald-500">✓</span> {s}
                  </div>
                ))}
              </div>
              <div className="bg-red-950/30 border border-red-900/30 rounded-xl p-3">
                <div className="text-red-400 text-xs font-bold mb-2 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Weaknesses
                </div>
                {analysis.weaknesses.map((w, i) => (
                  <div
                    key={i}
                    className="text-sm text-slate-300 flex gap-1.5 mb-1"
                  >
                    <span className="text-red-500">✗</span> {w}
                  </div>
                ))}
              </div>
            </div>

            {analysis.whatWentWrong.length > 0 && (
              <div className="bg-amber-950/30 border border-amber-900/30 rounded-xl p-3">
                <div className="text-amber-400 text-xs font-bold mb-2 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> What Went Wrong
                </div>
                {analysis.whatWentWrong.map((w, i) => (
                  <div key={i} className="text-sm text-slate-300 mb-1">
                    • {w}
                  </div>
                ))}
              </div>
            )}

            <div className="bg-blue-950/30 border border-blue-900/30 rounded-xl p-3">
              <div className="text-blue-400 text-xs font-bold mb-2">
                📈 How to Improve
              </div>
              {analysis.improvements.map((tip, i) => (
                <div key={i} className="text-sm text-slate-300 mb-1">
                  {i + 1}. {tip}
                </div>
              ))}
            </div>

            <div className="bg-teal-950/30 border border-teal-900/30 rounded-xl p-3">
              <div className="text-teal-400 text-xs font-bold mb-2">
                → Next Steps
              </div>
              {analysis.nextSteps.map((step, i) => (
                <div key={i} className="text-sm text-slate-300 mb-1">
                  → {step}
                </div>
              ))}
            </div>

            {analysis.patternFound && (
              <div className="bg-slate-800/50 border border-slate-700/30 rounded-xl p-3">
                <div className="text-teal-400 text-xs font-bold mb-1">
                  🔍 Pattern Detected
                </div>
                <p className="text-sm text-slate-300">
                  {analysis.patternFound}
                </p>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  )
}

// ─── Open Positions ───────────────────────────────────────────────────────────

function OpenPositions({
  wallet,
  priceMap,
  onClose,
}: {
  wallet: MockWallet
  priceMap: Record<string, number>
  onClose: (id: string, price: number) => void
}) {
  if (wallet.openPositions.length === 0) {
    return (
      <div className="text-center py-16 text-slate-500">
        <BarChart2 className="w-12 h-12 mx-auto mb-4 opacity-20" />
        <p className="text-lg font-medium mb-1">No open positions</p>
        <p className="text-sm">
          Use the terminal or AI signals to open your first trade
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {wallet.openPositions.map((pos) => {
        const currentPrice = priceMap[pos.symbol] ?? pos.entryPrice
        const pnl = pos.pnl ?? 0
        const isProfit = pnl >= 0
        return (
          <motion.div
            key={pos.id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-xl border p-4 ${
              isProfit
                ? 'bg-emerald-950/20 border-emerald-900/30'
                : 'bg-red-950/20 border-red-900/30'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-bold text-white text-lg">
                    {pos.asset}
                  </span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      pos.direction === 'long'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {pos.direction.toUpperCase()} {pos.leverage}x
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3 text-sm mb-2">
                  <div>
                    <div className="text-slate-500 text-xs">Entry</div>
                    <div className="text-slate-300">
                      ${fmt(pos.entryPrice, pos.entryPrice < 1 ? 5 : 2)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs">Current</div>
                    <div className="text-white font-medium">
                      ${fmt(currentPrice, currentPrice < 1 ? 5 : 2)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-xs">Margin</div>
                    <div className="text-slate-300">${fmt(pos.margin)}</div>
                  </div>
                </div>
                {(pos.stopLoss || pos.takeProfit) && (
                  <div className="flex gap-3 text-xs">
                    {pos.stopLoss && (
                      <span className="text-red-400">
                        SL: ${fmt(pos.stopLoss, pos.stopLoss < 1 ? 5 : 2)}
                      </span>
                    )}
                    {pos.takeProfit && (
                      <span className="text-emerald-400">
                        TP: ${fmt(pos.takeProfit, pos.takeProfit < 1 ? 5 : 2)}
                      </span>
                    )}
                  </div>
                )}
              </div>
              <div className="text-right">
                <div
                  className={`text-xl font-black ${isProfit ? 'text-emerald-400' : 'text-red-400'}`}
                >
                  {isProfit ? '+' : ''}${fmt(Math.abs(pnl))}
                </div>
                <div
                  className={`text-sm ${isProfit ? 'text-emerald-500' : 'text-red-500'}`}
                >
                  {fmtPct(pos.pnlPercent ?? 0)}
                </div>
                <Button
                  size="sm"
                  onClick={() => onClose(pos.id, currentPrice)}
                  className="mt-2 bg-slate-700 hover:bg-slate-600 text-white text-xs"
                >
                  <X className="w-3 h-3 mr-1" /> Close
                </Button>
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

// ─── Trade History ────────────────────────────────────────────────────────────

function TradeHistory({ wallet }: { wallet: MockWallet }) {
  if (wallet.closedPositions.length === 0) {
    return (
      <div className="text-center py-16 text-slate-500">
        <Clock className="w-12 h-12 mx-auto mb-4 opacity-20" />
        <p className="text-lg font-medium mb-1">No trade history</p>
        <p className="text-sm">Complete trades to see your performance log</p>
      </div>
    )
  }

  const wins = wallet.closedPositions.filter((p) => (p.pnl ?? 0) > 0).length
  const losses = wallet.closedPositions.filter((p) => (p.pnl ?? 0) <= 0).length
  const totalPnL = wallet.closedPositions.reduce((s, p) => s + (p.pnl ?? 0), 0)

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-slate-800/50 rounded-xl p-3 text-center">
          <div className="text-2xl font-black text-emerald-400">{wins}</div>
          <div className="text-xs text-slate-500">Wins</div>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-3 text-center">
          <div className="text-2xl font-black text-red-400">{losses}</div>
          <div className="text-xs text-slate-500">Losses</div>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-3 text-center">
          <div
            className={`text-2xl font-black ${totalPnL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}
          >
            {totalPnL >= 0 ? '+' : ''}${fmt(Math.abs(totalPnL))}
          </div>
          <div className="text-xs text-slate-500">Total P&L</div>
        </div>
      </div>

      {/* Trades */}
      <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl overflow-hidden">
        <div className="divide-y divide-slate-800/50">
          {wallet.closedPositions.map((pos) => {
            const isProfit = (pos.pnl ?? 0) >= 0
            return (
              <div
                key={pos.id}
                className="flex items-center justify-between px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      pos.direction === 'long'
                        ? 'bg-emerald-500/15'
                        : 'bg-red-500/15'
                    }`}
                  >
                    {pos.direction === 'long' ? (
                      <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4 text-red-400" />
                    )}
                  </div>
                  <div>
                    <div className="text-white font-medium text-sm">
                      {pos.asset}{' '}
                      <span className="text-xs text-slate-500">
                        {pos.leverage}x {pos.direction}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(
                        pos.closedAt ?? pos.openedAt,
                      ).toLocaleDateString()}
                      {pos.closeReason === 'stop_loss' && (
                        <span className="text-red-400 ml-1">SL hit</span>
                      )}
                      {pos.closeReason === 'take_profit' && (
                        <span className="text-emerald-400 ml-1">TP hit</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div
                    className={`font-bold text-sm ${isProfit ? 'text-emerald-400' : 'text-red-400'}`}
                  >
                    {isProfit ? '+' : ''}${fmt(Math.abs(pos.pnl ?? 0))}
                  </div>
                  <div
                    className={`text-xs ${isProfit ? 'text-emerald-500' : 'text-red-500'}`}
                  >
                    {fmtPct(pos.pnlPercent ?? 0)}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export function ProTradingTerminal() {
  const [wallet, setWallet] = useState<MockWallet | null>(null)
  const [tickers, setTickers] = useState<Ticker[]>([])
  const [activeMode, setActiveMode] = useState<TradeMode>('terminal')
  const [loading, setLoading] = useState(true)
  const [isResetting, setIsResetting] = useState(false)
  const [priceMap, setPriceMap] = useState<Record<string, number>>({})
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const loadData = useCallback(async () => {
    try {
      const [walletData, tickerData] = await Promise.all([
        getWalletFn(),
        getPopularTickersFn(),
      ])
      setWallet(walletData.wallet)
      setTickers(tickerData)
      const map: Record<string, number> = {}
      tickerData.forEach((t) => {
        map[t.symbol + 'USDT'] = t.price
      })
      setPriceMap(map)
    } catch (err) {
      console.error('Failed to load:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
    intervalRef.current = setInterval(() => void loadData(), 10000)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [loadData])

  const handleClose = async (posId: string, price: number) => {
    try {
      const result = await closePositionFn({
        data: { positionId: posId, closePrice: price, reason: 'manual' },
      })
      result.pnl >= 0
        ? toast.success(`Closed! Profit: +$${fmt(result.pnl)} 🎉`)
        : toast.error(`Closed. Loss: -$${fmt(Math.abs(result.pnl))}`)
      await loadData()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Close failed')
    }
  }

  const handleReset = async () => {
    if (!confirm('Reset wallet to $10,000? All trades cleared.')) return
    setIsResetting(true)
    try {
      await resetWalletFn()
      await loadData()
      toast.success('Wallet reset to $10,000! 🚀')
    } catch {
      toast.error('Reset failed')
    } finally {
      setIsResetting(false)
    }
  }

  const handleAutoTrade = async (
    asset: string,
    direction: 'long' | 'short',
    margin: number,
    lev: number,
    sl: number,
    tp: number,
  ) => {
    const ticker = tickers.find((t) => t.symbol === asset)
    if (!ticker || !wallet) {
      toast.info('Go to Terminal tab to place the trade')
      return
    }
    try {
      await openPositionFn({
        data: {
          asset,
          symbol: asset + 'USDT',
          direction,
          entryPrice: ticker.price,
          marginUsdt: Math.min(margin, wallet.balance),
          leverage: lev,
          stopLoss: sl,
          takeProfit: tp,
        },
      })
      toast.success(
        `Auto-trade opened: ${direction.toUpperCase()} ${asset} ${lev}x`,
      )
      await loadData()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Auto-trade failed')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <RefreshCw className="w-6 h-6 text-teal-400 animate-spin" />
        <span className="ml-3 text-slate-400">Loading Pro Terminal...</span>
      </div>
    )
  }

  if (!wallet) return null

  const totalEquity =
    wallet.balance +
    wallet.openPositions.reduce((s, p) => s + p.margin + (p.pnl ?? 0), 0)

  return (
    <div className="space-y-5">
      {/* Wallet Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0d1b2a] via-[#0a1628] to-[#0d1b2a] border border-teal-900/30 p-5"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(20,184,166,0.06),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(99,102,241,0.05),transparent_60%)]" />

        <div className="relative flex flex-wrap items-center gap-6">
          {/* Badge */}
          <div className="flex items-center gap-2 mb-1 w-full sm:w-auto">
            <span className="text-xs bg-amber-500/15 border border-amber-500/30 text-amber-400 px-3 py-1 rounded-full font-medium">
              📋 Paper Trading — $10,000 Demo Account
            </span>
            <span className="flex items-center gap-1 text-xs text-teal-400">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />{' '}
              LIVE PRICES
            </span>
          </div>

          <div className="flex flex-wrap gap-6 w-full">
            {[
              {
                label: 'Available Balance',
                value: `$${fmt(wallet.balance)}`,
                color: 'text-white',
                big: true,
              },
              {
                label: 'Total Equity',
                value: `$${fmt(totalEquity)}`,
                color: 'text-teal-300',
                big: false,
              },
              {
                label: 'Total P&L',
                value: `${wallet.totalPnL >= 0 ? '+' : ''}$${fmt(wallet.totalPnL)}`,
                color:
                  wallet.totalPnL >= 0 ? 'text-emerald-400' : 'text-red-400',
                big: false,
              },
              {
                label: 'Win Rate',
                value: `${wallet.winRate}%`,
                color: 'text-amber-300',
                big: false,
              },
              {
                label: 'Trades',
                value: wallet.tradesCount.toString(),
                color: 'text-purple-300',
                big: false,
              },
              {
                label: 'Open',
                value: wallet.openPositions.length.toString(),
                color: 'text-blue-300',
                big: false,
              },
            ].map(({ label, value, color, big }) => (
              <div key={label}>
                <div className="text-xs text-slate-500 uppercase tracking-wider mb-0.5">
                  {label}
                </div>
                <div
                  className={`font-black ${color} ${big ? 'text-3xl' : 'text-xl'}`}
                >
                  {value}
                </div>
              </div>
            ))}

            <div className="ml-auto">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                disabled={isResetting}
                className="text-slate-500 hover:text-red-400 text-xs"
              >
                <RotateCcw className="w-3 h-3 mr-1" />
                {isResetting ? 'Resetting...' : 'Reset'}
              </Button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Mode Tabs */}
      <div className="flex gap-1 bg-slate-800/50 p-1 rounded-xl border border-slate-700/40 w-fit">
        {[
          {
            id: 'terminal' as TradeMode,
            label: 'Trading Terminal',
            icon: Activity,
          },
          { id: 'signals' as TradeMode, label: 'AI Signals', icon: Bot },
          {
            id: 'analysis' as TradeMode,
            label: `Positions (${wallet.openPositions.length})`,
            icon: Layers,
          },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveMode(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeMode === id
                ? 'bg-teal-500 text-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {activeMode === 'terminal' && (
          <motion.div
            key="terminal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <TradingTerminal
              tickers={tickers}
              wallet={wallet}
              onRefresh={() => void loadData()}
            />
            <div className="mt-6">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-semibold text-slate-300">
                  Trade History
                </span>
              </div>
              <TradeHistory wallet={wallet} />
            </div>
          </motion.div>
        )}

        {activeMode === 'signals' && (
          <motion.div
            key="signals"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <AISignalsPanel tickers={tickers} onAutoTrade={handleAutoTrade} />
            <div className="mt-6">
              <AICoach wallet={wallet} />
            </div>
          </motion.div>
        )}

        {activeMode === 'analysis' && (
          <motion.div
            key="analysis"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <OpenPositions
              wallet={wallet}
              priceMap={priceMap}
              onClose={handleClose}
            />
            <AICoach wallet={wallet} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
