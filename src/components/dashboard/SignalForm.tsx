import { useState } from 'react'
import { motion } from 'motion/react'
import { useForm } from 'react-hook-form'
import {
  TrendingUp,
  TrendingDown,
  Target,
  Shield,
  DollarSign,
  Zap,
  FileText,
  Tag,
  Clock,
  AlertTriangle,
  Loader2,
  Check,
  Send,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { createSignalFn } from '@/server/functions/signals'
import { sendSignalAlertFn } from '@/server/functions/telegram'
import { toast } from 'sonner'

interface SignalFormData {
  asset: string
  assetType: 'crypto' | 'forex' | 'commodity'
  direction: 'long' | 'short'
  entryPrice: string
  targetPrice: string
  stopLoss: string
  takeProfit1: string
  takeProfit2: string
  takeProfit3: string
  leverage: string
  rationale: string
  timeframe: string
  riskLevel: 'low' | 'medium' | 'high'
  tags: string
}

interface SignalFormProps {
  onSuccess?: () => void
}

export function SignalForm({ onSuccess }: SignalFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [direction, setDirection] = useState<'long' | 'short'>('long')
  const [sendToTelegram, setSendToTelegram] = useState(true)

  const { register, handleSubmit, setValue, reset } = useForm<SignalFormData>({
    defaultValues: {
      asset: '',
      assetType: 'crypto',
      direction: 'long',
      entryPrice: '',
      targetPrice: '',
      stopLoss: '',
      takeProfit1: '',
      takeProfit2: '',
      takeProfit3: '',
      leverage: '',
      rationale: '',
      timeframe: '4h',
      riskLevel: 'medium',
      tags: '',
    },
  })

  const onSubmit = async (data: SignalFormData) => {
    if (!data.asset.trim()) {
      toast.error('Asset is required')
      return
    }

    const entryPrice = parseFloat(data.entryPrice)
    if (isNaN(entryPrice) || entryPrice <= 0) {
      toast.error('Valid entry price is required')
      return
    }

    setIsSubmitting(true)

    try {
      const tagsArray = data.tags
        ? data.tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        : null

      const signalData = {
        asset: data.asset.toUpperCase().trim(),
        assetType: data.assetType,
        direction: data.direction,
        entryPrice,
        targetPrice: data.targetPrice ? parseFloat(data.targetPrice) : null,
        stopLoss: data.stopLoss ? parseFloat(data.stopLoss) : null,
        takeProfit1: data.takeProfit1 ? parseFloat(data.takeProfit1) : null,
        takeProfit2: data.takeProfit2 ? parseFloat(data.takeProfit2) : null,
        takeProfit3: data.takeProfit3 ? parseFloat(data.takeProfit3) : null,
        leverage: data.leverage ? parseInt(data.leverage) : null,
        rationale: data.rationale || null,
        timeframe: data.timeframe || null,
        riskLevel: data.riskLevel || null,
        tags: tagsArray,
      }

      await createSignalFn({ data: signalData })

      // Send Telegram notification if enabled
      if (sendToTelegram) {
        try {
          await sendSignalAlertFn({
            data: {
              signal: {
                asset: signalData.asset,
                direction: signalData.direction,
                entryPrice: signalData.entryPrice,
                stopLoss: signalData.stopLoss,
                takeProfit1: signalData.takeProfit1,
                takeProfit2: signalData.takeProfit2,
                takeProfit3: signalData.takeProfit3,
                leverage: signalData.leverage,
                riskLevel: signalData.riskLevel,
                timeframe: signalData.timeframe,
                rationale: signalData.rationale,
              },
            },
          })
          toast.success('Signal created and sent to Telegram!')
        } catch (telegramError) {
          console.error('Telegram notification failed:', telegramError)
          toast.success('Signal created! (Telegram notification failed)')
        }
      } else {
        toast.success('Signal created successfully!')
      }

      reset()
      onSuccess?.()
    } catch (error) {
      console.error('Failed to create signal:', error)
      toast.error('Failed to create signal. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-6"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500">
          <Zap className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Create New Signal</h2>
          <p className="text-sm text-slate-400">
            Submit a trading signal to your subscribers
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Direction Toggle */}
        <div className="space-y-2">
          <Label className="text-slate-300">Direction</Label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setDirection('long')
                setValue('direction', 'long')
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all ${
                direction === 'long'
                  ? 'bg-teal-500/20 text-teal-400 border-2 border-teal-500'
                  : 'bg-slate-700/50 text-slate-400 border-2 border-transparent hover:bg-slate-700'
              }`}
            >
              <TrendingUp className="w-5 h-5" />
              Long
            </button>
            <button
              type="button"
              onClick={() => {
                setDirection('short')
                setValue('direction', 'short')
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all ${
                direction === 'short'
                  ? 'bg-red-500/20 text-red-400 border-2 border-red-500'
                  : 'bg-slate-700/50 text-slate-400 border-2 border-transparent hover:bg-slate-700'
              }`}
            >
              <TrendingDown className="w-5 h-5" />
              Short
            </button>
          </div>
        </div>

        {/* Asset & Type Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label
              htmlFor="asset"
              className="text-slate-300 flex items-center gap-2"
            >
              <DollarSign className="w-4 h-4" />
              Asset Symbol
            </Label>
            <Input
              id="asset"
              placeholder="BTC, ETH, EUR/USD, GOLD..."
              className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500"
              {...register('asset')}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-300">Asset Type</Label>
            <Select
              defaultValue="crypto"
              onValueChange={(value) =>
                setValue('assetType', value as 'crypto' | 'forex' | 'commodity')
              }
            >
              <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                <SelectItem value="crypto">Crypto</SelectItem>
                <SelectItem value="forex">Forex</SelectItem>
                <SelectItem value="commodity">Commodity</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Entry Price */}
        <div className="space-y-2">
          <Label
            htmlFor="entryPrice"
            className="text-slate-300 flex items-center gap-2"
          >
            <Target className="w-4 h-4" />
            Entry Price
          </Label>
          <Input
            id="entryPrice"
            type="number"
            step="any"
            placeholder="0.00"
            className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500"
            {...register('entryPrice')}
          />
        </div>

        {/* Stop Loss & Take Profits */}
        <div className="space-y-4">
          <Label className="text-slate-300 flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Risk Management
          </Label>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="space-y-1">
              <Label htmlFor="stopLoss" className="text-xs text-red-400">
                Stop Loss
              </Label>
              <Input
                id="stopLoss"
                type="number"
                step="any"
                placeholder="SL"
                className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 text-sm"
                {...register('stopLoss')}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="takeProfit1" className="text-xs text-teal-400">
                TP 1
              </Label>
              <Input
                id="takeProfit1"
                type="number"
                step="any"
                placeholder="TP1"
                className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 text-sm"
                {...register('takeProfit1')}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="takeProfit2" className="text-xs text-teal-400">
                TP 2
              </Label>
              <Input
                id="takeProfit2"
                type="number"
                step="any"
                placeholder="TP2"
                className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 text-sm"
                {...register('takeProfit2')}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="takeProfit3" className="text-xs text-teal-400">
                TP 3
              </Label>
              <Input
                id="takeProfit3"
                type="number"
                step="any"
                placeholder="TP3"
                className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 text-sm"
                {...register('takeProfit3')}
              />
            </div>
          </div>
        </div>

        {/* Leverage, Timeframe, Risk Level */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label
              htmlFor="leverage"
              className="text-slate-300 flex items-center gap-2"
            >
              <Zap className="w-4 h-4" />
              Leverage
            </Label>
            <Input
              id="leverage"
              type="number"
              min="1"
              max="125"
              placeholder="1-125x"
              className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500"
              {...register('leverage')}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-300 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Chart Timeframe
            </Label>
            <Select
              defaultValue="4h"
              onValueChange={(value) => setValue('timeframe', value)}
            >
              <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                <SelectItem value="15m">15 Minutes</SelectItem>
                <SelectItem value="30m">30 Minutes</SelectItem>
                <SelectItem value="1h">1 Hour</SelectItem>
                <SelectItem value="4h">4 Hours</SelectItem>
                <SelectItem value="1d">Daily (1D)</SelectItem>
                <SelectItem value="1w">Weekly (1W)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Risk Level
            </Label>
            <Select
              defaultValue="medium"
              onValueChange={(value) =>
                setValue('riskLevel', value as 'low' | 'medium' | 'high')
              }
            >
              <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                <SelectItem value="low">Low Risk</SelectItem>
                <SelectItem value="medium">Medium Risk</SelectItem>
                <SelectItem value="high">High Risk</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Rationale */}
        <div className="space-y-2">
          <Label
            htmlFor="rationale"
            className="text-slate-300 flex items-center gap-2"
          >
            <FileText className="w-4 h-4" />
            Analysis / Rationale
          </Label>
          <Textarea
            id="rationale"
            placeholder="Explain your trade setup, technical analysis, key levels..."
            className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500 min-h-[100px]"
            {...register('rationale')}
          />
        </div>

        {/* Tags */}
        <div className="space-y-2">
          <Label
            htmlFor="tags"
            className="text-slate-300 flex items-center gap-2"
          >
            <Tag className="w-4 h-4" />
            Tags (comma separated)
          </Label>
          <Input
            id="tags"
            placeholder="breakout, support, bullish..."
            className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500"
            {...register('tags')}
          />
        </div>

        {/* Telegram Toggle */}
        <div className="flex items-center justify-between p-4 rounded-xl bg-blue-500/10 border border-blue-500/30">
          <div className="flex items-center gap-3">
            <Send className="w-5 h-5 text-blue-400" />
            <div>
              <p className="text-sm font-medium text-white">Send to Telegram</p>
              <p className="text-xs text-slate-400">
                Notify subscribers instantly
              </p>
            </div>
          </div>
          <Switch
            checked={sendToTelegram}
            onCheckedChange={setSendToTelegram}
          />
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-6 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-black font-semibold text-lg"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Creating Signal...
            </>
          ) : (
            <>
              <Check className="w-5 h-5 mr-2" />
              Publish Signal
            </>
          )}
        </Button>
      </form>
    </motion.div>
  )
}
