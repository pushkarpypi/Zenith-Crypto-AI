import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  Eye,
  Plus,
  Trash2,
  Bell,
  BellOff,
  TrendingUp,
  TrendingDown,
  Edit3,
  Check,
  X,
  Star,
  AlertTriangle,
  Wifi,
  RefreshCw,
  ChevronUp,
  ChevronDown,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import {
  getWatchlistFn,
  addToWatchlistFn,
  removeFromWatchlistFn,
  updateWatchlistItemFn,
} from '@/server/functions/watchlist'
import { getBinance24hTickersFn } from '@/server/functions/binance'

interface WatchlistItem {
  id: string
  createdBy: string
  asset: string
  assetType: string
  alertPrice: number | null
  alertDirection: string | null
  notes: string | null
  createdAt: string
}

interface LivePrice {
  symbol: string
  price: string
  priceChangePercent: string
  highPrice: string
  lowPrice: string
  quoteVolume: string
}

const POPULAR_ASSETS = [
  'BTC',
  'ETH',
  'SOL',
  'BNB',
  'XRP',
  'ADA',
  'DOGE',
  'AVAX',
  'MATIC',
  'DOT',
  'LINK',
  'UNI',
  'LTC',
  'ATOM',
]

function formatPrice(price: string | number): string {
  const num = typeof price === 'string' ? parseFloat(price) : price
  if (num >= 1000)
    return num.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  if (num >= 1) return num.toFixed(4)
  return num.toFixed(6)
}

export function Watchlist() {
  const [items, setItems] = useState<WatchlistItem[]>([])
  const [livePrices, setLivePrices] = useState<Record<string, LivePrice>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [isLive, setIsLive] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  // Add form state
  const [newAsset, setNewAsset] = useState('')
  const [newAlertPrice, setNewAlertPrice] = useState('')
  const [newAlertDirection, setNewAlertDirection] = useState<'above' | 'below'>(
    'above',
  )
  const [newNotes, setNewNotes] = useState('')
  const [isAdding, setIsAdding] = useState(false)

  // Edit form state
  const [editAlertPrice, setEditAlertPrice] = useState('')
  const [editAlertDirection, setEditAlertDirection] = useState<
    'above' | 'below'
  >('above')
  const [editNotes, setEditNotes] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const loadWatchlist = useCallback(async () => {
    try {
      const { items: data } = await getWatchlistFn()
      setItems(data)
    } catch (err) {
      console.error('Failed to load watchlist:', err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const fetchLivePrices = useCallback(async (watchItems: WatchlistItem[]) => {
    if (watchItems.length === 0) return
    const cryptoItems = watchItems.filter((i) => i.assetType === 'crypto')
    if (cryptoItems.length === 0) return

    const symbols = cryptoItems.map((i) => `${i.asset}USDT`)
    try {
      const data = await getBinance24hTickersFn({ data: { symbols } })
      const priceMap: Record<string, LivePrice> = {}
      data.forEach((ticker) => {
        const asset = ticker.symbol.replace('USDT', '')
        priceMap[asset] = ticker
      })
      setLivePrices(priceMap)
      setIsLive(true)
    } catch (err) {
      console.error('Failed to fetch live prices:', err)
    }
  }, [])

  useEffect(() => {
    void loadWatchlist()
  }, [loadWatchlist])

  useEffect(() => {
    if (items.length > 0) {
      void fetchLivePrices(items)
      const interval = setInterval(() => void fetchLivePrices(items), 15000)
      return () => clearInterval(interval)
    }
  }, [items, fetchLivePrices])

  const handleAdd = async () => {
    if (!newAsset.trim()) {
      toast.error('Please enter an asset symbol')
      return
    }
    setIsAdding(true)
    try {
      const { item } = await addToWatchlistFn({
        data: {
          asset: newAsset.trim().toUpperCase(),
          assetType: 'crypto',
          alertPrice: newAlertPrice ? parseFloat(newAlertPrice) : null,
          alertDirection: newAlertPrice ? newAlertDirection : null,
          notes: newNotes || null,
        },
      })
      setItems((prev) => [item, ...prev])
      setNewAsset('')
      setNewAlertPrice('')
      setNewNotes('')
      setShowAddForm(false)
      toast.success(`${item.asset} added to watchlist`)
    } catch (err) {
      toast.error('Failed to add to watchlist')
      console.error(err)
    } finally {
      setIsAdding(false)
    }
  }

  const handleRemove = async (id: string, asset: string) => {
    try {
      await removeFromWatchlistFn({ data: { id } })
      setItems((prev) => prev.filter((i) => i.id !== id))
      toast.success(`${asset} removed from watchlist`)
    } catch (err) {
      toast.error('Failed to remove from watchlist')
      console.error(err)
    }
  }

  const startEdit = (item: WatchlistItem) => {
    setEditingId(item.id)
    setEditAlertPrice(item.alertPrice?.toString() ?? '')
    setEditAlertDirection((item.alertDirection as 'above' | 'below') ?? 'above')
    setEditNotes(item.notes ?? '')
  }

  const handleSaveEdit = async (id: string) => {
    setIsSaving(true)
    try {
      const { item } = await updateWatchlistItemFn({
        data: {
          id,
          alertPrice: editAlertPrice ? parseFloat(editAlertPrice) : null,
          alertDirection: editAlertPrice ? editAlertDirection : null,
          notes: editNotes || null,
        },
      })
      setItems((prev) =>
        prev.map((i) =>
          i.id === id
            ? {
                ...i,
                alertPrice: item.alertPrice,
                alertDirection: item.alertDirection,
                notes: item.notes,
              }
            : i,
        ),
      )
      setEditingId(null)
      toast.success('Alert updated')
    } catch (err) {
      toast.error('Failed to update alert')
      console.error(err)
    } finally {
      setIsSaving(false)
    }
  }

  const checkAlertTriggered = (item: WatchlistItem): boolean => {
    if (!item.alertPrice || !item.alertDirection) return false
    const lp = livePrices[item.asset]
    if (!lp) return false
    const currentPrice = parseFloat(lp.price)
    if (item.alertDirection === 'above' && currentPrice >= item.alertPrice)
      return true
    if (item.alertDirection === 'below' && currentPrice <= item.alertPrice)
      return true
    return false
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600">
            <Eye className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2
              className="text-xl font-bold text-white"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Watchlist
            </h2>
            <div className="flex items-center gap-2">
              <p className="text-sm text-slate-400">
                {items.length} assets tracked
              </p>
              {isLive && (
                <span className="flex items-center gap-1 text-xs text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void fetchLivePrices(items)}
            className="border-slate-700 text-slate-400 hover:text-white"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-violet-600 hover:bg-violet-500 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Asset
          </Button>
        </div>
      </div>

      {/* Add Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-5 rounded-2xl bg-slate-800/60 border border-violet-500/30 space-y-4">
              <h3 className="font-semibold text-white">Add to Watchlist</h3>

              {/* Quick picks */}
              <div>
                <p className="text-xs text-slate-400 mb-2">Quick pick</p>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_ASSETS.map((a) => (
                    <button
                      key={a}
                      onClick={() => setNewAsset(a)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all ${
                        newAsset === a
                          ? 'bg-violet-600 border-violet-500 text-white'
                          : 'border-slate-700 text-slate-400 hover:border-violet-500/50 hover:text-white'
                      }`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Asset Symbol
                  </label>
                  <Input
                    value={newAsset}
                    onChange={(e) => setNewAsset(e.target.value.toUpperCase())}
                    placeholder="e.g. BTC, ETH"
                    className="bg-slate-900 border-slate-700 text-white uppercase"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">
                    Alert Price (optional)
                  </label>
                  <div className="flex gap-2">
                    <Input
                      value={newAlertPrice}
                      onChange={(e) => setNewAlertPrice(e.target.value)}
                      placeholder="Price target"
                      type="number"
                      className="bg-slate-900 border-slate-700 text-white"
                    />
                    <div className="flex rounded-lg border border-slate-700 overflow-hidden">
                      <button
                        onClick={() => setNewAlertDirection('above')}
                        className={`px-2 py-1 text-xs flex items-center gap-1 transition-colors ${newAlertDirection === 'above' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'}`}
                      >
                        <ChevronUp className="w-3 h-3" /> Above
                      </button>
                      <button
                        onClick={() => setNewAlertDirection('below')}
                        className={`px-2 py-1 text-xs flex items-center gap-1 transition-colors ${newAlertDirection === 'below' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'}`}
                      >
                        <ChevronDown className="w-3 h-3" /> Below
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 mb-1 block">
                  Notes (optional)
                </label>
                <Input
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Why you're watching this asset..."
                  className="bg-slate-900 border-slate-700 text-white"
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button
                  variant="ghost"
                  onClick={() => setShowAddForm(false)}
                  className="text-slate-400"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => void handleAdd()}
                  disabled={isAdding}
                  className="bg-violet-600 hover:bg-violet-500 text-white"
                >
                  {isAdding ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />{' '}
                      Adding...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Star className="w-4 h-4" /> Add to Watchlist
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty State */}
      {items.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16 rounded-2xl border border-dashed border-slate-700"
        >
          <div className="w-16 h-16 rounded-2xl bg-violet-500/10 flex items-center justify-center mx-auto mb-4">
            <Eye className="w-8 h-8 text-violet-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">
            Your watchlist is empty
          </h3>
          <p className="text-slate-400 text-sm mb-6">
            Track assets and set price alerts to never miss an opportunity
          </p>
          <Button
            onClick={() => setShowAddForm(true)}
            className="bg-violet-600 hover:bg-violet-500 text-white"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Your First Asset
          </Button>
        </motion.div>
      )}

      {/* Watchlist Items */}
      <div className="space-y-3">
        <AnimatePresence>
          {items.map((item, index) => {
            const lp = livePrices[item.asset]
            const priceChange = lp ? parseFloat(lp.priceChangePercent) : 0
            const isPositive = priceChange >= 0
            const isAlertTriggered = checkAlertTriggered(item)
            const isEditing = editingId === item.id

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: index * 0.05 }}
                className={`p-4 rounded-2xl border transition-all ${
                  isAlertTriggered
                    ? 'bg-amber-500/10 border-amber-500/50 shadow-lg shadow-amber-500/10'
                    : 'bg-slate-800/40 border-slate-700/50 hover:border-violet-500/30'
                }`}
              >
                {isAlertTriggered && (
                  <div className="flex items-center gap-2 mb-3 px-3 py-2 rounded-lg bg-amber-500/20 border border-amber-500/30">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span className="text-amber-300 text-sm font-medium">
                      Price alert triggered! {item.asset} is{' '}
                      {item.alertDirection} ${item.alertPrice?.toLocaleString()}
                    </span>
                  </div>
                )}

                <div className="flex items-start justify-between gap-4">
                  {/* Left: Asset info */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white flex-shrink-0 ${
                        isPositive
                          ? 'bg-gradient-to-br from-emerald-500 to-teal-600'
                          : 'bg-gradient-to-br from-rose-500 to-red-600'
                      }`}
                    >
                      {item.asset.slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="font-bold text-white"
                          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                        >
                          {item.asset}
                        </span>
                        <Badge
                          variant="outline"
                          className="text-xs border-slate-600 text-slate-400 hidden sm:inline-flex"
                        >
                          {item.assetType}
                        </Badge>
                        {isLive && lp && (
                          <Wifi className="w-3 h-3 text-emerald-400" />
                        )}
                      </div>
                      {item.notes && (
                        <p className="text-xs text-slate-400 truncate max-w-48">
                          {item.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Price */}
                  {lp && (
                    <div className="text-right flex-shrink-0">
                      <p
                        className="text-lg font-bold text-white"
                        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                      >
                        ${formatPrice(lp.price)}
                      </p>
                      <div
                        className={`flex items-center gap-1 justify-end text-sm font-medium ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}
                      >
                        {isPositive ? (
                          <TrendingUp className="w-3 h-3" />
                        ) : (
                          <TrendingDown className="w-3 h-3" />
                        )}
                        {isPositive ? '+' : ''}
                        {priceChange.toFixed(2)}%
                      </div>
                    </div>
                  )}
                </div>

                {/* Alert display */}
                {!isEditing && item.alertPrice && (
                  <div className="mt-3 flex items-center gap-2 text-sm">
                    <Bell className="w-3.5 h-3.5 text-violet-400" />
                    <span className="text-slate-400">
                      Alert {item.alertDirection}{' '}
                      <span className="text-violet-300 font-medium">
                        ${item.alertPrice.toLocaleString()}
                      </span>
                    </span>
                    {lp && (
                      <span className="text-xs text-slate-500">
                        (
                        {Math.abs(
                          ((parseFloat(lp.price) - item.alertPrice) /
                            item.alertPrice) *
                            100,
                        ).toFixed(2)}
                        % away)
                      </span>
                    )}
                  </div>
                )}

                {/* Edit form inline */}
                <AnimatePresence>
                  {isEditing && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 space-y-3 overflow-hidden"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-slate-400 mb-1 block">
                            Alert Price
                          </label>
                          <div className="flex gap-2">
                            <Input
                              value={editAlertPrice}
                              onChange={(e) =>
                                setEditAlertPrice(e.target.value)
                              }
                              placeholder="Price target"
                              type="number"
                              className="bg-slate-900 border-slate-700 text-white text-sm"
                            />
                            <div className="flex rounded-lg border border-slate-700 overflow-hidden">
                              <button
                                onClick={() => setEditAlertDirection('above')}
                                className={`px-2 text-xs flex items-center gap-1 transition-colors ${editAlertDirection === 'above' ? 'bg-emerald-600 text-white' : 'text-slate-400'}`}
                              >
                                <ChevronUp className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => setEditAlertDirection('below')}
                                className={`px-2 text-xs flex items-center gap-1 transition-colors ${editAlertDirection === 'below' ? 'bg-rose-600 text-white' : 'text-slate-400'}`}
                              >
                                <ChevronDown className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="text-xs text-slate-400 mb-1 block">
                            Notes
                          </label>
                          <Input
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            placeholder="Notes..."
                            className="bg-slate-900 border-slate-700 text-white text-sm"
                          />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => void handleSaveEdit(item.id)}
                          disabled={isSaving}
                          className="bg-violet-600 hover:bg-violet-500 text-white"
                        >
                          <Check className="w-3 h-3 mr-1" /> Save
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingId(null)}
                          className="text-slate-400"
                        >
                          <X className="w-3 h-3 mr-1" /> Cancel
                        </Button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Action buttons */}
                {!isEditing && (
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      {item.alertPrice ? (
                        <Bell className="w-3 h-3 text-violet-400" />
                      ) : (
                        <BellOff className="w-3 h-3" />
                      )}
                      {item.alertPrice ? 'Alert set' : 'No alert'}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEdit(item)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-violet-400 hover:bg-violet-500/10 transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => void handleRemove(item.id, item.asset)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  )
}
