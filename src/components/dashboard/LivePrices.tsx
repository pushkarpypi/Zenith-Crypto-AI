import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import {
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { getPopularTickersFn } from '@/server/functions/binance'
import { Button } from '@/components/ui/button'

interface TickerData {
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

export function LivePrices() {
  const [tickers, setTickers] = useState<TickerData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isConnected, setIsConnected] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  const fetchPrices = async () => {
    try {
      const data = await getPopularTickersFn()
      setTickers(data)
      setIsConnected(true)
      setLastUpdate(new Date())
    } catch (error) {
      console.error('Failed to fetch prices:', error)
      setIsConnected(false)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void fetchPrices()

    // Refresh every 15 seconds
    const interval = setInterval(() => {
      void fetchPrices()
    }, 15000)

    return () => clearInterval(interval)
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-800/50 rounded-2xl border border-slate-700/50 overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 border-b border-slate-700/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500">
            <TrendingUp className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3
              className="font-semibold text-white"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Live Prices
            </h3>
            <p className="text-xs text-slate-500">
              {lastUpdate
                ? `Updated ${lastUpdate.toLocaleTimeString()}`
                : 'Loading...'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
              isConnected
                ? 'bg-teal-500/20 text-teal-400'
                : 'bg-red-500/20 text-red-400'
            }`}
          >
            {isConnected ? (
              <Wifi className="w-3 h-3" />
            ) : (
              <WifiOff className="w-3 h-3" />
            )}
            {isConnected ? 'Live' : 'Offline'}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={fetchPrices}
            disabled={isLoading}
            className="h-8 w-8 text-slate-400 hover:text-white"
          >
            <RefreshCw
              className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}
            />
          </Button>
        </div>
      </div>

      {/* Prices grid */}
      <div className="p-4">
        {isLoading && tickers.length === 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="p-3 rounded-xl bg-slate-700/30 animate-pulse"
              >
                <div className="h-4 w-12 bg-slate-700 rounded mb-2" />
                <div className="h-6 w-20 bg-slate-700 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {tickers.map((ticker) => {
              const isPositive = ticker.change24h >= 0

              return (
                <motion.div
                  key={ticker.symbol}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-3 rounded-xl bg-slate-700/30 hover:bg-slate-700/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{ticker.icon}</span>
                    <span className="font-medium text-white text-sm">
                      {ticker.symbol}
                    </span>
                  </div>
                  <p
                    className="text-white font-bold"
                    style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                  >
                    {ticker.priceFormatted}
                  </p>
                  <div
                    className={`flex items-center gap-1 text-xs mt-1 ${
                      isPositive ? 'text-teal-400' : 'text-red-400'
                    }`}
                  >
                    {isPositive ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    {isPositive ? '+' : ''}
                    {ticker.change24h.toFixed(2)}%
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </motion.div>
  )
}
