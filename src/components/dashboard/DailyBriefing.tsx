import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  Newspaper,
  Sparkles,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Minus,
  ChevronDown,
  ChevronUp,
  Clock,
  Zap,
  Brain,
  Target,
  AlertTriangle,
  CheckCircle,
  BookOpen,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getAIMarketAnalysisFn } from '@/server/functions/ai-signals'
import { getSentimentAnalysisFn } from '@/server/functions/sentiment'
import { getBinance24hTickersFn } from '@/server/functions/binance'

interface MarketSnapshot {
  symbol: string
  price: string
  change: string
  isPositive: boolean
}

interface BriefingSection {
  id: string
  title: string
  icon: React.ElementType
  content: string
  type: 'info' | 'warning' | 'success' | 'neutral'
  expanded: boolean
}

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

const TYPE_STYLES = {
  info: {
    border: 'border-blue-500/20',
    bg: 'bg-blue-500/5',
    icon: 'text-blue-400',
    dot: 'bg-blue-400',
  },
  warning: {
    border: 'border-amber-500/20',
    bg: 'bg-amber-500/5',
    icon: 'text-amber-400',
    dot: 'bg-amber-400',
  },
  success: {
    border: 'border-emerald-500/20',
    bg: 'bg-emerald-500/5',
    icon: 'text-emerald-400',
    dot: 'bg-emerald-400',
  },
  neutral: {
    border: 'border-slate-600/30',
    bg: 'bg-slate-800/30',
    icon: 'text-slate-400',
    dot: 'bg-slate-400',
  },
}

export function DailyBriefing({ userName }: { userName: string }) {
  const [isLoading, setIsLoading] = useState(false)
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null)
  const [marketData, setMarketData] = useState<MarketSnapshot[]>([])
  const [fearGreed, setFearGreed] = useState<number | null>(null)
  const [overallSentiment, setOverallSentiment] = useState<
    'bullish' | 'bearish' | 'neutral'
  >('neutral')
  const [topOpportunities, setTopOpportunities] = useState<
    Array<{ asset: string; direction: string; reason: string }>
  >([])
  const [sections, setSections] = useState<BriefingSection[]>([])
  const [hasLoaded, setHasLoaded] = useState(false)

  const loadBriefing = useCallback(async () => {
    setIsLoading(true)
    try {
      const SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT']
      const ASSETS = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP']

      const [tickers, sentiment, aiAnalysis] = await Promise.all([
        getBinance24hTickersFn({ data: { symbols: SYMBOLS } }),
        getSentimentAnalysisFn({ data: {} }),
        getAIMarketAnalysisFn({ data: { assets: ASSETS } }).catch(() => null),
      ])

      const snaps: MarketSnapshot[] = tickers.map((t) => ({
        symbol: t.symbol.replace('USDT', ''),
        price: t.price,
        change: t.priceChangePercent,
        isPositive: parseFloat(t.priceChangePercent) >= 0,
      }))
      setMarketData(snaps)

      const sa = sentiment.analysis
      setFearGreed(sa.fearGreedIndex)
      setOverallSentiment(sa.overallSentiment)

      const builtSections: BriefingSection[] = []

      // AI Summary
      if (sa.aiSummary) {
        builtSections.push({
          id: 'ai-summary',
          title: 'AI Market Summary',
          icon: Brain,
          content: sa.aiSummary,
          type:
            sa.overallSentiment === 'bullish'
              ? 'success'
              : sa.overallSentiment === 'bearish'
                ? 'warning'
                : 'neutral',
          expanded: true,
        })
      }

      // Market sentiment detail
      const sentimentDetail = `News sentiment is ${sa.overallSentiment} (score: ${sa.sentimentScore > 0 ? '+' : ''}${sa.sentimentScore}). Analyzed ${sa.positiveCount + sa.negativeCount + sa.neutralCount} articles: ${sa.positiveCount} positive, ${sa.negativeCount} negative, ${sa.neutralCount} neutral. Fear & Greed index: ${sa.fearGreedIndex}/100.`
      builtSections.push({
        id: 'sentiment',
        title: 'Sentiment Breakdown',
        icon: Target,
        content: sentimentDetail,
        type: sa.overallSentiment === 'bullish' ? 'success' : 'neutral',
        expanded: false,
      })

      // Top movers
      const sorted = [...snaps].sort(
        (a, b) =>
          Math.abs(parseFloat(b.change)) - Math.abs(parseFloat(a.change)),
      )
      const topMover = sorted[0]
      if (topMover) {
        const direction = parseFloat(topMover.change) > 0 ? 'up' : 'down'
        builtSections.push({
          id: 'movers',
          title: 'Top Mover Today',
          icon: Zap,
          content: `${topMover.symbol} is the biggest mover today, ${direction} ${Math.abs(parseFloat(topMover.change)).toFixed(2)}% at $${parseFloat(topMover.price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}. ${direction === 'up' ? 'Strong bullish momentum — consider watching for continuation or pullback entry.' : 'Heavy selling pressure — wait for stabilization before considering any long positions.'}`,
          type: direction === 'up' ? 'success' : 'warning',
          expanded: false,
        })
      }

      // AI opportunities
      if (aiAnalysis?.analysis?.topOpportunities?.length) {
        setTopOpportunities(aiAnalysis.analysis.topOpportunities)
        const ops = aiAnalysis.analysis.topOpportunities
          .slice(0, 3)
          .map((op) => `${op.asset} (${op.direction}): ${op.reason}`)
          .join(' • ')
        builtSections.push({
          id: 'opportunities',
          title: 'AI-Spotted Opportunities',
          icon: Sparkles,
          content: ops,
          type: 'info',
          expanded: false,
        })
      }

      // Risk warnings
      const warnings = aiAnalysis?.analysis?.riskWarnings ?? [
        'Always use stop losses. Never risk more than 1-2% per trade. Markets can be highly volatile.',
      ]
      builtSections.push({
        id: 'risks',
        title: 'Risk Warnings',
        icon: AlertTriangle,
        content: warnings.join(' • '),
        type: 'warning',
        expanded: false,
      })

      // Daily tip
      const tips = [
        'The trend is your friend until it ends. Always trade with the broader market trend for higher probability setups.',
        'Position sizing matters more than entry price. Proper risk management separates professionals from amateurs.',
        'Patience is a trading edge. Missing a trade is better than forcing a bad one.',
        'Keep a trading journal. Patterns in your wins and losses reveal your true edge.',
        'Never add to a losing position. Cut losses early and let winners run.',
        'Volume confirms price action. A breakout without volume is often a fakeout.',
      ]
      const dailyTip = tips[new Date().getDate() % tips.length]
      builtSections.push({
        id: 'tip',
        title: "Today's Trading Insight",
        icon: BookOpen,
        content: dailyTip,
        type: 'info',
        expanded: false,
      })

      setSections(builtSections)
      setLastRefresh(new Date())
      setHasLoaded(true)
    } catch (err) {
      console.error('Failed to load briefing:', err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadBriefing()
  }, [loadBriefing])

  const toggleSection = (id: string) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, expanded: !s.expanded } : s)),
    )
  }

  const getFearGreedLabel = (fg: number): { label: string; color: string } => {
    if (fg <= 20) return { label: 'Extreme Fear', color: 'text-red-400' }
    if (fg <= 40) return { label: 'Fear', color: 'text-orange-400' }
    if (fg <= 60) return { label: 'Neutral', color: 'text-yellow-400' }
    if (fg <= 80) return { label: 'Greed', color: 'text-lime-400' }
    return { label: 'Extreme Greed', color: 'text-emerald-400' }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500">
              <Newspaper className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2
                className="text-xl font-bold text-white"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                {getGreeting()}, {userName || 'Trader'} 👋
              </h2>
              <p className="text-sm text-slate-400">
                AI Daily Market Briefing
                {lastRefresh && (
                  <span className="ml-2 text-xs text-slate-500">
                    <Clock className="w-3 h-3 inline mr-1" />
                    {formatTime(lastRefresh)}
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadBriefing()}
          disabled={isLoading}
          className="border-slate-700 text-slate-400 hover:text-white"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {/* Loading State */}
      {isLoading && !hasLoaded && (
        <div className="py-12 text-center">
          <div className="w-10 h-10 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400 text-sm">
            Compiling your personalized briefing with AI...
          </p>
        </div>
      )}

      <AnimatePresence mode="popLayout">
        {hasLoaded && (
          <>
            {/* Market Snapshot Row */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
            >
              {marketData.map((m, i) => (
                <motion.div
                  key={m.symbol}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className={`p-3 rounded-xl border text-center ${
                    m.isPositive
                      ? 'bg-emerald-500/5 border-emerald-500/20'
                      : 'bg-rose-500/5 border-rose-500/20'
                  }`}
                >
                  <p className="text-xs text-slate-400 mb-1">{m.symbol}</p>
                  <p
                    className="text-sm font-bold text-white"
                    style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                  >
                    $
                    {parseFloat(m.price) >= 1000
                      ? parseFloat(m.price).toLocaleString('en-US', {
                          maximumFractionDigits: 0,
                        })
                      : parseFloat(m.price).toFixed(2)}
                  </p>
                  <div
                    className={`flex items-center justify-center gap-0.5 text-xs font-medium ${m.isPositive ? 'text-emerald-400' : 'text-rose-400'}`}
                  >
                    {m.isPositive ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    {m.isPositive ? '+' : ''}
                    {parseFloat(m.change).toFixed(2)}%
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Fear & Greed + Sentiment Summary Bar */}
            {fearGreed !== null && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 flex flex-col sm:flex-row items-start sm:items-center gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="text-center">
                    <p className="text-xs text-slate-400 mb-1">Fear & Greed</p>
                    <p
                      className={`text-2xl font-bold ${getFearGreedLabel(fearGreed).color}`}
                      style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                    >
                      {fearGreed}
                    </p>
                    <p
                      className={`text-xs ${getFearGreedLabel(fearGreed).color}`}
                    >
                      {getFearGreedLabel(fearGreed).label}
                    </p>
                  </div>
                  <div className="w-px h-10 bg-slate-700" />
                  <div className="text-center">
                    <p className="text-xs text-slate-400 mb-1">Market Mood</p>
                    <p
                      className={`text-sm font-bold capitalize ${
                        overallSentiment === 'bullish'
                          ? 'text-emerald-400'
                          : overallSentiment === 'bearish'
                            ? 'text-rose-400'
                            : 'text-yellow-400'
                      }`}
                    >
                      {overallSentiment === 'bullish'
                        ? '🐂'
                        : overallSentiment === 'bearish'
                          ? '🐻'
                          : '😐'}{' '}
                      {overallSentiment}
                    </p>
                  </div>
                </div>

                {/* Gauge Bar */}
                <div className="flex-1 w-full sm:w-auto">
                  <div className="relative h-2 rounded-full bg-gradient-to-r from-red-500 via-yellow-400 to-emerald-500">
                    <motion.div
                      initial={{ left: '50%' }}
                      animate={{ left: `${fearGreed}%` }}
                      transition={{ type: 'spring', stiffness: 80 }}
                      className="absolute -top-1 w-4 h-4 rounded-full bg-white border-2 border-slate-800 shadow-lg"
                      style={{ transform: 'translateX(-50%)' }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-slate-500 mt-1">
                    <span>Fear</span>
                    <span>Greed</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Expandable Sections */}
            <div className="space-y-3">
              {sections.map((section, index) => {
                const styles = TYPE_STYLES[section.type]
                return (
                  <motion.div
                    key={section.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + index * 0.05 }}
                    className={`rounded-xl border overflow-hidden ${styles.border} ${styles.bg}`}
                  >
                    <button
                      onClick={() => toggleSection(section.id)}
                      className="w-full flex items-center justify-between p-4 text-left hover:bg-white/5 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${styles.dot}`} />
                        <section.icon className={`w-4 h-4 ${styles.icon}`} />
                        <span className="font-medium text-white text-sm">
                          {section.title}
                        </span>
                      </div>
                      {section.expanded ? (
                        <ChevronUp className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                    <AnimatePresence>
                      {section.expanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 border-t border-white/5">
                            <p className="text-sm text-slate-300 leading-relaxed mt-3">
                              {section.content}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )
              })}
            </div>

            {/* Top Opportunities quick list */}
            {topOpportunities.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/50"
              >
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-violet-400" />
                  <span className="text-sm font-semibold text-white">
                    Quick Opportunities
                  </span>
                </div>
                <div className="space-y-2">
                  {topOpportunities.slice(0, 3).map((op, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                          op.direction === 'long'
                            ? 'bg-emerald-500/20'
                            : 'bg-rose-500/20'
                        }`}
                      >
                        {op.direction === 'long' ? (
                          <TrendingUp className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <TrendingDown className="w-3 h-3 text-rose-400" />
                        )}
                      </div>
                      <div>
                        <span className="text-sm font-medium text-white">
                          {op.asset}
                        </span>
                        <span
                          className={`ml-2 text-xs font-medium px-1.5 py-0.5 rounded ${op.direction === 'long' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}
                        >
                          {op.direction}
                        </span>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {op.reason}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Checklist for the day */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="p-4 rounded-xl bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/50"
            >
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle className="w-4 h-4 text-teal-400" />
                <span className="text-sm font-semibold text-white">
                  Trader's Daily Checklist
                </span>
              </div>
              <ul className="space-y-2">
                {[
                  'Review open positions and adjust stop losses if needed',
                  'Check economic calendar for major announcements',
                  'Validate signals against current market sentiment',
                  'Set max daily loss limit before trading',
                  "Log yesterday's trades in your journal",
                ].map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm text-slate-400"
                  >
                    <Minus className="w-4 h-4 text-teal-500 flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
