import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  Sparkles,
  TrendingUp,
  TrendingDown,
  Minus,
  Target,
  Shield,
  Zap,
  Brain,
  Loader2,
  AlertTriangle,
  Send,
  RefreshCw,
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
import { generateAISignalFn } from '@/server/functions/ai-signals'
import { createSignalFn } from '@/server/functions/signals'
import { sendSignalAlertFn } from '@/server/functions/telegram'
import { toast } from 'sonner'

const POPULAR_ASSETS = [
  'BTC',
  'ETH',
  'SOL',
  'BNB',
  'XRP',
  'ADA',
  'DOGE',
  'AVAX',
  'DOT',
  'LINK',
]

const TIMEFRAMES = [
  { value: '15m', label: '15 Minutes' },
  { value: '1h', label: '1 Hour' },
  { value: '4h', label: '4 Hours' },
  { value: '1d', label: 'Daily (1D)' },
]

interface AIAnalysis {
  asset: string
  direction: 'long' | 'short' | 'neutral'
  confidence: number
  entryPrice: number
  stopLoss: number
  takeProfit1: number
  takeProfit2: number | null
  takeProfit3: number | null
  leverage: number
  timeframe: string
  riskLevel: 'low' | 'medium' | 'high'
  rationale: string
  technicalIndicators: {
    rsi: number
    macd: string
    ema: string
    support: number
    resistance: number
  }
  sentiment: string
}

interface AISignalGeneratorProps {
  onSignalCreated?: () => void
}

export function AISignalGenerator({ onSignalCreated }: AISignalGeneratorProps) {
  const [selectedAsset, setSelectedAsset] = useState('BTC')
  const [timeframe, setTimeframe] = useState('4h')
  const [isGenerating, setIsGenerating] = useState(false)
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null)
  const [isPublishing, setIsPublishing] = useState(false)
  const [sendToTelegram, setSendToTelegram] = useState(true)

  const generateSignal = async () => {
    setIsGenerating(true)
    setAnalysis(null)

    try {
      const result = await generateAISignalFn({
        data: {
          asset: selectedAsset,
          timeframe: timeframe as '15m' | '1h' | '4h' | '1d',
        },
      })

      setAnalysis(result.analysis)
      toast.success('AI analysis complete!')
    } catch (error) {
      console.error('Failed to generate signal:', error)
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to generate AI signal. Please try again.'
      toast.error(message)
    } finally {
      setIsGenerating(false)
    }
  }

  const publishSignal = async () => {
    if (!analysis || analysis.direction === 'neutral') return

    setIsPublishing(true)

    try {
      await createSignalFn({
        data: {
          asset: analysis.asset,
          assetType: 'crypto',
          direction: analysis.direction,
          entryPrice: analysis.entryPrice,
          stopLoss: analysis.stopLoss,
          takeProfit1: analysis.takeProfit1,
          takeProfit2: analysis.takeProfit2,
          takeProfit3: analysis.takeProfit3,
          leverage: analysis.leverage,
          rationale: analysis.rationale,
          timeframe: analysis.timeframe,
          riskLevel: analysis.riskLevel,
          tags: ['ai-generated', 'gemini'],
        },
      })

      if (sendToTelegram) {
        try {
          await sendSignalAlertFn({
            data: {
              signal: {
                asset: analysis.asset,
                direction: analysis.direction,
                entryPrice: analysis.entryPrice,
                stopLoss: analysis.stopLoss,
                takeProfit1: analysis.takeProfit1,
                takeProfit2: analysis.takeProfit2,
                takeProfit3: analysis.takeProfit3,
                leverage: analysis.leverage,
                riskLevel: analysis.riskLevel,
                timeframe: analysis.timeframe,
                rationale: analysis.rationale,
              },
            },
          })
          toast.success('Signal published and sent to Telegram!')
        } catch (telegramError) {
          console.error('Telegram alert failed:', telegramError)
          toast.success('Signal published! (Telegram alert failed)')
        }
      } else {
        toast.success('Signal published successfully!')
      }

      setAnalysis(null)
      onSignalCreated?.()
    } catch (error) {
      console.error('Failed to publish signal:', error)
      toast.error('Failed to publish signal')
    } finally {
      setIsPublishing(false)
    }
  }

  const getDirectionColor = (direction: string) => {
    if (direction === 'long') return 'text-teal-400'
    if (direction === 'short') return 'text-red-400'
    return 'text-slate-400'
  }

  const getDirectionBg = (direction: string) => {
    if (direction === 'long') return 'bg-teal-500/20 border-teal-500/30'
    if (direction === 'short') return 'bg-red-500/20 border-red-500/30'
    return 'bg-slate-500/20 border-slate-500/30'
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 70) return 'text-teal-400'
    if (confidence >= 50) return 'text-amber-400'
    return 'text-red-400'
  }

  const getRiskColor = (risk: string) => {
    if (risk === 'low') return 'text-teal-400 bg-teal-500/20'
    if (risk === 'medium') return 'text-amber-400 bg-amber-500/20'
    return 'text-red-400 bg-red-500/20'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-800/50 rounded-2xl border border-slate-700/50 overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 border-b border-slate-700/50 bg-gradient-to-r from-purple-500/10 to-cyan-500/10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-purple-500 to-cyan-500">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">
              AI Signal Generator
            </h2>
            <p className="text-sm text-slate-400">
              Powered by Google Gemini — real market data analysis
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Asset selector */}
          <div className="space-y-2">
            <Label className="text-slate-300">Asset</Label>
            <Select value={selectedAsset} onValueChange={setSelectedAsset}>
              <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                {POPULAR_ASSETS.map((asset) => (
                  <SelectItem key={asset} value={asset}>
                    {asset}/USDT
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Timeframe selector */}
          <div className="space-y-2">
            <Label className="text-slate-300">Chart Timeframe</Label>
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

        {/* Generate button */}
        <Button
          onClick={generateSignal}
          disabled={isGenerating}
          className="w-full py-6 bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600 text-white font-semibold text-lg"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Analyzing {selectedAsset} on {timeframe} chart...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 mr-2" />
              Generate AI Signal
            </>
          )}
        </Button>
      </div>

      {/* Analysis Result */}
      <AnimatePresence>
        {analysis && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-slate-700/50"
          >
            <div className="p-6 space-y-6">
              {/* Direction & Confidence */}
              <div className="flex items-center justify-between">
                <div
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${getDirectionBg(analysis.direction)}`}
                >
                  {analysis.direction === 'long' && (
                    <TrendingUp className="w-6 h-6 text-teal-400" />
                  )}
                  {analysis.direction === 'short' && (
                    <TrendingDown className="w-6 h-6 text-red-400" />
                  )}
                  {analysis.direction === 'neutral' && (
                    <Minus className="w-6 h-6 text-slate-400" />
                  )}
                  <div>
                    <p
                      className={`text-lg font-bold ${getDirectionColor(analysis.direction)}`}
                    >
                      {analysis.direction.toUpperCase()}
                    </p>
                    <p className="text-xs text-slate-500">
                      {analysis.asset}/USDT · {analysis.timeframe}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-sm text-slate-500">Confidence</p>
                  <p
                    className={`text-2xl font-bold ${getConfidenceColor(analysis.confidence)}`}
                  >
                    {analysis.confidence}%
                  </p>
                </div>
              </div>

              {/* Price Levels */}
              {analysis.direction !== 'neutral' && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-slate-700/30">
                    <div className="flex items-center gap-1 text-xs text-slate-500 mb-1">
                      <Target className="w-3 h-3" />
                      Entry
                    </div>
                    <p className="text-white font-bold">
                      ${analysis.entryPrice.toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-red-500/10">
                    <div className="flex items-center gap-1 text-xs text-red-400 mb-1">
                      <Shield className="w-3 h-3" />
                      Stop Loss
                    </div>
                    <p className="text-white font-bold">
                      ${analysis.stopLoss.toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-teal-500/10">
                    <div className="flex items-center gap-1 text-xs text-teal-400 mb-1">
                      <Target className="w-3 h-3" />
                      TP 1
                    </div>
                    <p className="text-white font-bold">
                      ${analysis.takeProfit1.toLocaleString()}
                    </p>
                  </div>
                  {analysis.takeProfit2 && (
                    <div className="p-3 rounded-xl bg-teal-500/10">
                      <div className="flex items-center gap-1 text-xs text-teal-400 mb-1">
                        <Target className="w-3 h-3" />
                        TP 2
                      </div>
                      <p className="text-white font-bold">
                        ${analysis.takeProfit2.toLocaleString()}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Technical Indicators */}
              <div className="p-4 rounded-xl bg-slate-700/20 border border-slate-700/30">
                <h4 className="text-sm font-medium text-slate-400 mb-3">
                  Technical Indicators
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
                  <div>
                    <p className="text-slate-500">RSI</p>
                    <p
                      className={`font-medium ${
                        analysis.technicalIndicators.rsi > 70
                          ? 'text-red-400'
                          : analysis.technicalIndicators.rsi < 30
                            ? 'text-teal-400'
                            : 'text-white'
                      }`}
                    >
                      {analysis.technicalIndicators.rsi.toFixed(1)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Trend</p>
                    <p className="text-white font-medium capitalize">
                      {analysis.technicalIndicators.macd}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">EMA</p>
                    <p className="text-white font-medium capitalize">
                      {analysis.technicalIndicators.ema}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Support</p>
                    <p className="text-white font-medium">
                      ${analysis.technicalIndicators.support.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Resistance</p>
                    <p className="text-white font-medium">
                      $
                      {analysis.technicalIndicators.resistance.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Rationale */}
              <div className="p-4 rounded-xl bg-slate-700/20 border border-slate-700/30">
                <h4 className="text-sm font-medium text-slate-400 mb-2">
                  ✨ Gemini AI Analysis
                </h4>
                <p className="text-slate-300 text-sm leading-relaxed">
                  {analysis.rationale}
                </p>
              </div>

              {/* Meta info */}
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${getRiskColor(analysis.riskLevel)}`}
                >
                  {analysis.riskLevel.toUpperCase()} RISK
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-700/50 text-slate-400 text-xs">
                  <Zap className="w-3 h-3 inline mr-1" />
                  {analysis.leverage}x Leverage
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-700/50 text-slate-400 text-xs capitalize">
                  Sentiment: {analysis.sentiment}
                </span>
                <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 text-xs">
                  ✦ Gemini 2.0 Flash
                </span>
              </div>

              {/* Actions */}
              {analysis.direction !== 'neutral' && (
                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-700/50">
                  <div className="flex items-center gap-2">
                    <Switch
                      id="telegram"
                      checked={sendToTelegram}
                      onCheckedChange={setSendToTelegram}
                    />
                    <Label
                      htmlFor="telegram"
                      className="text-sm text-slate-400"
                    >
                      Send to Telegram
                    </Label>
                  </div>

                  <div className="flex gap-2 sm:ml-auto">
                    <Button
                      variant="outline"
                      onClick={generateSignal}
                      disabled={isGenerating}
                      className="border-slate-600 text-slate-300"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Regenerate
                    </Button>
                    <Button
                      onClick={publishSignal}
                      disabled={isPublishing}
                      className="bg-teal-500 hover:bg-teal-600 text-black"
                    >
                      {isPublishing ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4 mr-2" />
                      )}
                      Publish Signal
                    </Button>
                  </div>
                </div>
              )}

              {analysis.direction === 'neutral' && (
                <div className="flex items-center gap-2 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                  <p className="text-sm text-amber-400">
                    AI recommends waiting for a clearer setup. No trade signal
                    generated.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
