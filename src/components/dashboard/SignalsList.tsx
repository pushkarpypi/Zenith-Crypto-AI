import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  TrendingUp,
  TrendingDown,
  Clock,
  Target,
  Shield,
  MoreVertical,
  CheckCircle,
  XCircle,
  MinusCircle,
  Trash2,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { closeSignalFn, deleteSignalFn } from '@/server/functions/signals'
import { toast } from 'sonner'
import type { Signals } from '@/server/lib/db.types'

interface SignalsListProps {
  signals: Signals[]
  onRefresh: () => void
  isLoading?: boolean
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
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

function SignalCard({
  signal,
  onRefresh,
}: {
  signal: Signals
  onRefresh: () => void
}) {
  const [isClosing, setIsClosing] = useState(false)
  const [closeDialogOpen, setCloseDialogOpen] = useState(false)
  const [closeResult, setCloseResult] = useState<'win' | 'loss' | 'breakeven'>(
    'win',
  )
  const [pnlPercent, setPnlPercent] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  const isLong = signal.direction === 'long'
  const isActive = signal.status === 'active'

  const handleClose = async () => {
    setIsClosing(true)
    try {
      await closeSignalFn({
        data: {
          id: signal.$id,
          result: closeResult,
          profitLossPercent: parseFloat(pnlPercent) || 0,
        },
      })
      toast.success('Signal closed successfully!')
      setCloseDialogOpen(false)
      onRefresh()
    } catch (error) {
      console.error('Failed to close signal:', error)
      toast.error('Failed to close signal')
    } finally {
      setIsClosing(false)
    }
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await deleteSignalFn({ data: { id: signal.$id } })
      toast.success('Signal deleted')
      onRefresh()
    } catch (error) {
      console.error('Failed to delete signal:', error)
      toast.error('Failed to delete signal')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className={`p-4 rounded-xl border transition-all ${
          isActive
            ? 'bg-slate-800/50 border-slate-700/50 hover:border-slate-600/50'
            : 'bg-slate-800/30 border-slate-700/30'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          {/* Left: Direction & Asset */}
          <div className="flex items-center gap-3">
            <div
              className={`p-2 rounded-lg ${
                isLong ? 'bg-teal-500/20' : 'bg-red-500/20'
              }`}
            >
              {isLong ? (
                <TrendingUp
                  className={`w-5 h-5 ${isLong ? 'text-teal-400' : 'text-red-400'}`}
                />
              ) : (
                <TrendingDown
                  className={`w-5 h-5 ${isLong ? 'text-teal-400' : 'text-red-400'}`}
                />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="font-bold text-white text-lg"
                  style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  {signal.asset}
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-xs font-medium ${
                    isLong
                      ? 'bg-teal-500/20 text-teal-400'
                      : 'bg-red-500/20 text-red-400'
                  }`}
                >
                  {signal.direction.toUpperCase()}
                </span>
                {signal.leverage && (
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 text-xs font-medium">
                    {signal.leverage}x
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                <Clock className="w-3 h-3" />
                {formatDate(signal.$createdAt)}
                <span className="text-slate-600">•</span>
                <span className="capitalize">{signal.assetType}</span>
              </div>
            </div>
          </div>

          {/* Right: Status & Actions */}
          <div className="flex items-center gap-2">
            {/* Status badge */}
            {signal.status === 'active' && (
              <span className="px-2 py-1 rounded-full bg-blue-500/20 text-blue-400 text-xs font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                Active
              </span>
            )}
            {signal.status === 'closed' && signal.result === 'win' && (
              <span className="px-2 py-1 rounded-full bg-teal-500/20 text-teal-400 text-xs font-medium flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                Win{' '}
                {signal.profitLossPercent !== null &&
                  `+${signal.profitLossPercent}%`}
              </span>
            )}
            {signal.status === 'closed' && signal.result === 'loss' && (
              <span className="px-2 py-1 rounded-full bg-red-500/20 text-red-400 text-xs font-medium flex items-center gap-1">
                <XCircle className="w-3 h-3" />
                Loss{' '}
                {signal.profitLossPercent !== null &&
                  `${signal.profitLossPercent}%`}
              </span>
            )}
            {signal.status === 'closed' && signal.result === 'breakeven' && (
              <span className="px-2 py-1 rounded-full bg-slate-500/20 text-slate-400 text-xs font-medium flex items-center gap-1">
                <MinusCircle className="w-3 h-3" />
                Breakeven
              </span>
            )}

            {/* Actions dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-slate-400 hover:text-white"
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="bg-slate-800 border-slate-700"
              >
                {isActive && (
                  <DropdownMenuItem
                    onClick={() => setCloseDialogOpen(true)}
                    className="text-slate-300 focus:text-white focus:bg-slate-700"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Close Signal
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator className="bg-slate-700" />
                <DropdownMenuItem
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="text-red-400 focus:text-red-300 focus:bg-red-500/10"
                >
                  {isDeleting ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4 mr-2" />
                  )}
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Price levels */}
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-2 rounded-lg bg-slate-700/30">
            <div className="flex items-center gap-1 text-xs text-slate-500 mb-1">
              <Target className="w-3 h-3" />
              Entry
            </div>
            <p className="text-white font-medium">
              ${formatPrice(signal.entryPrice)}
            </p>
          </div>
          <div className="p-2 rounded-lg bg-red-500/10">
            <div className="flex items-center gap-1 text-xs text-red-400 mb-1">
              <Shield className="w-3 h-3" />
              Stop Loss
            </div>
            <p className="text-white font-medium">
              ${formatPrice(signal.stopLoss)}
            </p>
          </div>
          <div className="p-2 rounded-lg bg-teal-500/10">
            <div className="flex items-center gap-1 text-xs text-teal-400 mb-1">
              <Target className="w-3 h-3" />
              TP 1
            </div>
            <p className="text-white font-medium">
              ${formatPrice(signal.takeProfit1)}
            </p>
          </div>
          <div className="p-2 rounded-lg bg-teal-500/10">
            <div className="flex items-center gap-1 text-xs text-teal-400 mb-1">
              <Target className="w-3 h-3" />
              TP 2
            </div>
            <p className="text-white font-medium">
              ${formatPrice(signal.takeProfit2)}
            </p>
          </div>
        </div>

        {/* Rationale */}
        {signal.rationale && (
          <div className="mt-3 p-3 rounded-lg bg-slate-700/20 border border-slate-700/30">
            <p className="text-sm text-slate-400 line-clamp-2">
              {signal.rationale}
            </p>
          </div>
        )}

        {/* Tags */}
        {signal.tags && signal.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {signal.tags.map((tag, i) => (
              <span
                key={i}
                className="px-2 py-0.5 rounded bg-slate-700/50 text-slate-400 text-xs"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </motion.div>

      {/* Close Signal Dialog */}
      <Dialog open={closeDialogOpen} onOpenChange={setCloseDialogOpen}>
        <DialogContent className="bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-white">Close Signal</DialogTitle>
            <DialogDescription className="text-slate-400">
              Record the result of this {signal.asset} {signal.direction} trade.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-slate-300">Result</Label>
              <div className="flex gap-2">
                {(['win', 'loss', 'breakeven'] as const).map((result) => (
                  <button
                    key={result}
                    type="button"
                    onClick={() => setCloseResult(result)}
                    className={`flex-1 py-2 rounded-lg font-medium transition-all capitalize ${
                      closeResult === result
                        ? result === 'win'
                          ? 'bg-teal-500/20 text-teal-400 border-2 border-teal-500'
                          : result === 'loss'
                            ? 'bg-red-500/20 text-red-400 border-2 border-red-500'
                            : 'bg-slate-500/20 text-slate-400 border-2 border-slate-500'
                        : 'bg-slate-700/50 text-slate-400 border-2 border-transparent hover:bg-slate-700'
                    }`}
                  >
                    {result}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pnl" className="text-slate-300">
                Profit/Loss %
              </Label>
              <Input
                id="pnl"
                type="number"
                step="0.01"
                placeholder="e.g. 15.5 or -8.2"
                value={pnlPercent}
                onChange={(e) => setPnlPercent(e.target.value)}
                className="bg-slate-700/50 border-slate-600 text-white"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCloseDialogOpen(false)}
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              Cancel
            </Button>
            <Button
              onClick={handleClose}
              disabled={isClosing}
              className="bg-teal-500 hover:bg-teal-600 text-black"
            >
              {isClosing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Closing...
                </>
              ) : (
                'Close Signal'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function SignalsList({
  signals,
  onRefresh,
  isLoading,
}: SignalsListProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-teal-400 animate-spin" />
      </div>
    )
  }

  if (signals.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-4">
          <Target className="w-8 h-8 text-slate-600" />
        </div>
        <h3 className="text-lg font-medium text-white mb-2">No signals yet</h3>
        <p className="text-slate-400">
          Create your first trading signal to get started.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <AnimatePresence mode="popLayout">
        {signals.map((signal) => (
          <SignalCard key={signal.$id} signal={signal} onRefresh={onRefresh} />
        ))}
      </AnimatePresence>
    </div>
  )
}
