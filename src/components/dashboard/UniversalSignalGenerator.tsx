import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  Sparkles,
  Brain,
  Loader2,
  Send,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Minus,
  Zap,
  Globe,
  Star,
  AlertTriangle,
  CheckCircle2,
  BarChart3,
  Activity,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import {
  generateUniversalSignalFn,
  type UniversalSignal,
  type SignalStrategy,
} from '@/server/functions/universal-signals'
import { ALL_ASSETS, type AssetCategory } from '@/server/functions/market-data'
import { toast } from 'sonner'

// ─── Asset categories config ───────────────────────────────────────────────

const CATEGORY_CONFIG: Record<
  AssetCategory,
  { label: string; color: string; bg: string; border: string; icon: string }
> = {
  crypto: {
    label: 'Crypto',
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/30',
    icon: '🪙',
  },
  forex: {
    label: 'Forex',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    icon: '💱',
  },
  commodity: {
    label: 'Commodities',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    icon: '🏅',
  },
  index: {
    label: 'Indices',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/30',
    icon: '📊',
  },
}

const STRATEGIES: {
  value: SignalStrategy
  label: string
  description: string
  icon: string
}[] = [
  {
    value: 'ai_best',
    label: '🤖 AI Best Pick',
    description: 'AI selects optimal strategy',
    icon: '🤖',
  },
  {
    value: 'spot_buy',
    label: '✅ Spot Buy',
    description: 'Simple buy, no leverage',
    icon: '✅',
  },
  {
    value: 'spot_sell',
    label: '❌ Spot Sell/Exit',
    description: 'Sell or exit long position',
    icon: '❌',
  },
  {
    value: 'futures_long',
    label: '⬆️ Futures Long',
    description: 'Leveraged long position',
    icon: '⬆️',
  },
  {
    value: 'futures_short',
    label: '⬇️ Futures Short',
    description: 'Leveraged short position',
    icon: '⬇️',
  },
  {
    value: 'options_call',
    label: '📞 Options Call',
    description: 'Call option (bullish)',
    icon: '📞',
  },
  {
    value: 'options_put',
    label: '🤙 Options Put',
    description: 'Put option (bearish)',
    icon: '🤙',
  },
  {
    value: 'bull_spread',
    label: '🐂 Bull Spread',
    description: 'Buy low strike, sell high strike call',
    icon: '🐂',
  },
  {
    value: 'bear_spread',
    label: '🐻 Bear Spread',
    description: 'Buy high strike, sell low strike put',
    icon: '🐻',
  },
  {
    value: 'hedge',
    label: '🛡️ Hedging',
    description: 'Hedge existing position',
    icon: '🛡️',
  },
]

const TIMEFRAMES = [
  { value: '5m', label: '5 Minutes' },
  { value: '15m', label: '15 Minutes' },
  { value: '30m', label: '30 Minutes' },
  { value: '1h', label: '1 Hour' },
  { value: '4h', label: '4 Hours' },
  { value: '1d', label: 'Daily (1D)' },
]

interface Props {
  onSignalCreated?: () => void
  isPremium?: boolean
}

export function UniversalSignalGenerator({
  onSignalCreated,
  isPremium = false,
}: Props) {
  const [category, setCategory] = useState<AssetCategory>('crypto')
  const [assetId, setAssetId] = useState('BTC')
  const [strategy, setStrategy] = useState<SignalStrategy>('ai_best')
  const [timeframe, setTimeframe] = useState('1h')
  const [publishToDb, setPublishToDb] = useState(true)
  const [sendToTelegram, setSendToTelegram] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const [signal, setSignal] = useState<UniversalSignal | null>(null)

  const assetsInCategory = ALL_ASSETS.filter((a) => a.category === category)

  const handleCategoryChange = (cat: AssetCategory) => {
    setCategory(cat)
    const first = ALL_ASSETS.find((a) => a.category === cat)
    if (first) setAssetId(first.id)
    setSignal(null)
  }

  const generate = async () => {
    setIsGenerating(true)
    setSignal(null)
    try {
      const result = await generateUniversalSignalFn({
        data: {
          assetId,
          strategy,
          timeframe: timeframe as '5m' | '15m' | '30m' | '1h' | '4h' | '1d',
          publishToDb,
          sendToTelegram,
        },
      })
      setSignal(result.signal)
      if (result.signal.savedToDb) {
        onSignalCreated?.()
        toast.success('Signal published to dashboard!')
      }
      if (result.signal.telegramSent) {
        toast.success('Signal sent to Telegram!')
      } else if (sendToTelegram && result.signal.direction !== 'neutral') {
        toast.info('Telegram: Bot token or chat ID not configured.')
      }
      if (!result.signal.savedToDb && !result.signal.telegramSent) {
        toast.success('Signal generated!')
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Signal generation failed'
      toast.error(msg)
    } finally {
      setIsGenerating(false)
    }
  }

  const dirColor = (d: string) =>
    d === 'long'
      ? 'text-emerald-400'
      : d === 'short'
        ? 'text-red-400'
        : 'text-slate-400'
  const dirBg = (d: string) =>
    d === 'long'
      ? 'bg-emerald-500/10 border-emerald-500/30'
      : d === 'short'
        ? 'bg-red-500/10 border-red-500/30'
        : 'bg-slate-700/30 border-slate-600/30'
  const riskColor = (r: string) =>
    r === 'low'
      ? 'bg-emerald-500/20 text-emerald-400'
      : r === 'medium'
        ? 'bg-amber-500/20 text-amber-400'
        : 'bg-red-500/20 text-red-400'
  const confColor = (c: number) =>
    c >= 70 ? 'text-emerald-400' : c >= 55 ? 'text-amber-400' : 'text-red-400'

  const formatPrice = (p: number) => {
    if (!signal) return p.toString()
    if (signal.assetCategory === 'forex') return p.toFixed(4)
    if (p >= 10000)
      return `$${p.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
    if (p >= 100) return `$${p.toFixed(2)}`
    if (p >= 1) return `$${p.toFixed(4)}`
    return `$${p.toFixed(6)}`
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-700/50 overflow-hidden bg-slate-800/30"
    >
      {/* Header */}
      <div className="p-6 border-b border-slate-700/50 bg-gradient-to-r from-purple-500/10 via-indigo-500/10 to-cyan-500/10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-500 to-cyan-500">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white">
                Universal AI Signal Generator
              </h2>
              {isPremium && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-medium">
                  <Star className="w-2.5 h-2.5 inline mr-1" />
                  Premium
                </span>
              )}
            </div>
            <p className="text-sm text-slate-400 mt-0.5">
              Crypto · Forex · Gold/Silver · Commodities — All strategies, real
              prices
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Category selector */}
        <div>
          <Label className="text-slate-300 mb-3 block">Asset Category</Label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {(
              Object.entries(CATEGORY_CONFIG) as [
                AssetCategory,
                typeof CATEGORY_CONFIG.crypto,
              ][]
            ).map(([cat, cfg]) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`p-3 rounded-xl border text-sm font-medium transition-all duration-200 ${
                  category === cat
                    ? `${cfg.bg} ${cfg.border} ${cfg.color}`
                    : 'bg-slate-800/40 border-slate-700/40 text-slate-500 hover:text-slate-300 hover:border-slate-600'
                }`}
              >
                <div className="text-lg mb-1">{cfg.icon}</div>
                <div>{cfg.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Controls row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Asset */}
          <div className="space-y-2">
            <Label className="text-slate-300">
              <Globe className="w-3.5 h-3.5 inline mr-1.5" />
              Asset
            </Label>
            <Select value={assetId} onValueChange={setAssetId}>
              <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700 max-h-64">
                {assetsInCategory.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    <span className="mr-1.5">{a.icon}</span>
                    {a.name} ({a.displaySymbol})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Strategy */}
          <div className="space-y-2">
            <Label className="text-slate-300">
              <BarChart3 className="w-3.5 h-3.5 inline mr-1.5" />
              Strategy
            </Label>
            <Select
              value={strategy}
              onValueChange={(v) => setStrategy(v as SignalStrategy)}
            >
              <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                {STRATEGIES.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Timeframe */}
          <div className="space-y-2">
            <Label className="text-slate-300">
              <Activity className="w-3.5 h-3.5 inline mr-1.5" />
              Chart Timeframe
            </Label>
            <Select value={timeframe} onValueChange={setTimeframe}>
              <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                {TIMEFRAMES.map((tf) => (
                  <SelectItem key={tf.value} value={tf.value}>
                    {tf.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Options */}
        <div className="flex flex-wrap gap-6">
          <div className="flex items-center gap-2">
            <Switch
              id="publish"
              checked={publishToDb}
              onCheckedChange={setPublishToDb}
            />
            <Label
              htmlFor="publish"
              className="text-sm text-slate-400 cursor-pointer"
            >
              Publish to My Signals
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch
              id="telegram"
              checked={sendToTelegram}
              onCheckedChange={setSendToTelegram}
            />
            <Label
              htmlFor="telegram"
              className="text-sm text-slate-400 cursor-pointer"
            >
              Send to Telegram
            </Label>
          </div>
        </div>

        {/* Generate button */}
        <Button
          onClick={() => void generate()}
          disabled={isGenerating}
          className="w-full py-6 bg-gradient-to-r from-purple-500 via-indigo-500 to-cyan-500 hover:opacity-90 text-white font-semibold text-lg shadow-lg shadow-purple-500/20"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Analyzing {ALL_ASSETS.find((a) => a.id === assetId)?.name} on{' '}
              {timeframe} chart...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 mr-2" />
              Generate Signal —{' '}
              {ALL_ASSETS.find((a) => a.id === assetId)?.displaySymbol} ·{' '}
              {timeframe}
            </>
          )}
        </Button>
      </div>

      {/* Signal Result */}
      <AnimatePresence>
        {signal && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-slate-700/50"
          >
            <div className="p-6 space-y-5">
              {/* Asset + direction header */}
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${dirBg(signal.direction)}`}
                >
                  {signal.direction === 'long' && (
                    <TrendingUp className="w-6 h-6 text-emerald-400" />
                  )}
                  {signal.direction === 'short' && (
                    <TrendingDown className="w-6 h-6 text-red-400" />
                  )}
                  {signal.direction === 'neutral' && (
                    <Minus className="w-6 h-6 text-slate-400" />
                  )}
                  <div>
                    <p
                      className={`text-lg font-bold ${dirColor(signal.direction)}`}
                    >
                      {signal.direction.toUpperCase()} — {signal.strategyName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {signal.assetName} · {signal.displaySymbol} ·{' '}
                      {signal.timeframe}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Win Probability</p>
                    <p
                      className={`text-2xl font-bold ${confColor(signal.winProbability)}`}
                    >
                      {signal.winProbability}%
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Confidence</p>
                    <p
                      className={`text-2xl font-bold ${confColor(signal.confidence)}`}
                    >
                      {signal.confidence}%
                    </p>
                  </div>
                </div>
              </div>

              {/* Strategy description */}
              {signal.strategyDetails && (
                <div className="p-3 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                  <p className="text-xs text-indigo-300">
                    {signal.strategyDetails}
                  </p>
                </div>
              )}

              {/* Price levels */}
              {signal.direction !== 'neutral' && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  <PriceBox
                    label="Entry"
                    value={formatPrice(signal.entryPrice)}
                    color="blue"
                  />
                  <PriceBox
                    label="Stop Loss"
                    value={formatPrice(signal.stopLoss)}
                    color="red"
                  />
                  <PriceBox
                    label="TP 1"
                    value={formatPrice(signal.takeProfit1)}
                    color="green"
                  />
                  {signal.takeProfit2 && (
                    <PriceBox
                      label="TP 2"
                      value={formatPrice(signal.takeProfit2)}
                      color="green"
                    />
                  )}
                  {signal.takeProfit3 && (
                    <PriceBox
                      label="TP 3"
                      value={formatPrice(signal.takeProfit3)}
                      color="green"
                    />
                  )}
                  <div className="p-3 rounded-xl bg-slate-700/30">
                    <p className="text-xs text-slate-500 mb-1">R:R Ratio</p>
                    <p className="font-bold text-white">
                      1:{signal.riskRewardRatio.toFixed(1)}
                    </p>
                  </div>
                </div>
              )}

              {/* Options-specific */}
              {signal.strikePrice && (
                <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 space-y-2">
                  <p className="text-sm font-semibold text-purple-400">
                    Options Details
                  </p>
                  <div className="grid grid-cols-3 gap-3 text-sm">
                    <div>
                      <p className="text-slate-500">Strike</p>
                      <p className="text-white font-medium">
                        {formatPrice(signal.strikePrice)}
                      </p>
                    </div>
                    {signal.expiry && (
                      <div>
                        <p className="text-slate-500">Expiry</p>
                        <p className="text-white font-medium">
                          {signal.expiry} days
                        </p>
                      </div>
                    )}
                    {signal.premium && (
                      <div>
                        <p className="text-slate-500">Premium</p>
                        <p className="text-white font-medium">
                          ~{signal.premium}%
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Spread-specific */}
              {signal.lowerStrike && signal.upperStrike && (
                <div className="p-4 rounded-xl bg-teal-500/10 border border-teal-500/20 space-y-2">
                  <p className="text-sm font-semibold text-teal-400">
                    Spread Details
                  </p>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-slate-500">Lower Strike</p>
                      <p className="text-white font-medium">
                        {formatPrice(signal.lowerStrike)}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Upper Strike</p>
                      <p className="text-white font-medium">
                        {formatPrice(signal.upperStrike)}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Hedge-specific */}
              {signal.hedgeAsset && (
                <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20 space-y-2">
                  <p className="text-sm font-semibold text-orange-400">
                    Hedge Details
                  </p>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-slate-500">Hedge Asset</p>
                      <p className="text-white font-medium">
                        {signal.hedgeAsset}
                      </p>
                    </div>
                    {signal.hedgeRatio && (
                      <div>
                        <p className="text-slate-500">Hedge Ratio</p>
                        <p className="text-white font-medium">
                          {(signal.hedgeRatio * 100).toFixed(0)}%
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Technicals */}
              <div className="p-4 rounded-xl bg-slate-700/20 border border-slate-700/30">
                <p className="text-xs font-semibold text-slate-400 mb-3">
                  Technical Indicators
                </p>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-3 text-xs">
                  <TechBox
                    label="RSI"
                    value={signal.technicalIndicators.rsi.toFixed(1)}
                    highlight={
                      signal.technicalIndicators.rsi > 70
                        ? 'red'
                        : signal.technicalIndicators.rsi < 30
                          ? 'green'
                          : undefined
                    }
                  />
                  <TechBox
                    label="MACD"
                    value={signal.technicalIndicators.macdSignal.toUpperCase()}
                  />
                  <TechBox
                    label="Trend"
                    value={signal.technicalIndicators.trend.toUpperCase()}
                  />
                  <TechBox
                    label="Momentum"
                    value={signal.technicalIndicators.momentum.toUpperCase()}
                  />
                  <TechBox
                    label="Support"
                    value={formatPrice(signal.technicalIndicators.support)}
                  />
                  <TechBox
                    label="Resistance"
                    value={formatPrice(signal.technicalIndicators.resistance)}
                  />
                </div>
              </div>

              {/* AI Rationale */}
              <div className="p-4 rounded-xl bg-slate-700/20 border border-slate-700/30">
                <p className="text-xs font-semibold text-slate-400 mb-2">
                  ✨ Gemini AI Analysis
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {signal.rationale}
                </p>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${riskColor(signal.riskLevel)}`}
                >
                  {signal.riskLevel.toUpperCase()} RISK
                </span>
                {signal.leverage > 1 && (
                  <span className="px-3 py-1 rounded-full bg-slate-700/50 text-slate-300 text-xs">
                    <Zap className="w-3 h-3 inline mr-1" />
                    {signal.leverage}x
                  </span>
                )}
                <span className="px-3 py-1 rounded-full bg-slate-700/50 text-slate-400 text-xs capitalize">
                  {signal.marketCondition}
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-700/50 text-slate-400 text-xs">
                  Expected: {signal.expectedMove}
                </span>
                <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 text-xs">
                  ✨ Gemini 2.0 Flash
                </span>
                {signal.savedToDb && (
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs">
                    <CheckCircle2 className="w-3 h-3 inline mr-1" />
                    Saved
                  </span>
                )}
                {signal.telegramSent && (
                  <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 text-xs">
                    <Send className="w-3 h-3 inline mr-1" />
                    Telegram✔
                  </span>
                )}
              </div>

              {/* Neutral warning */}
              {signal.direction === 'neutral' && (
                <div className="flex items-center gap-2 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
                  <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />
                  <p className="text-sm text-amber-300">
                    AI sees no clear setup right now. Market is uncertain — wait
                    for stronger confluence.
                  </p>
                </div>
              )}

              {/* Regenerate */}
              <div className="flex justify-end pt-2 border-t border-slate-700/50">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void generate()}
                  disabled={isGenerating}
                  className="border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Regenerate Signal
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function PriceBox({
  label,
  value,
  color,
}: {
  label: string
  value: string
  color: 'blue' | 'red' | 'green'
}) {
  const colorMap = {
    blue: 'bg-blue-500/10 text-blue-400',
    red: 'bg-red-500/10 text-red-400',
    green: 'bg-emerald-500/10 text-emerald-400',
  }
  return (
    <div className={`p-3 rounded-xl ${colorMap[color]}`}>
      <p className="text-xs mb-1 opacity-80">{label}</p>
      <p className="font-bold text-white text-sm">{value}</p>
    </div>
  )
}

function TechBox({
  label,
  value,
  highlight,
}: {
  label: string
  value: string
  highlight?: 'red' | 'green'
}) {
  const color =
    highlight === 'red'
      ? 'text-red-400'
      : highlight === 'green'
        ? 'text-emerald-400'
        : 'text-white'
  return (
    <div>
      <p className="text-slate-500 mb-0.5">{label}</p>
      <p className={`font-medium ${color}`}>{value}</p>
    </div>
  )
}
