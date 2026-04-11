import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { TrendingUp, TrendingDown, ArrowUp, ArrowDown } from 'lucide-react'
import { getPopularTickersFn } from '@/server/functions/binance'

interface TickerItem {
  symbol: string
  name: string
  price: string
  change: number
  high24h: string
  low24h: string
  icon: string
}

// Fallback data for SSR/initial render
const fallbackData: TickerItem[] = [
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    price: '$67,842.50',
    change: 2.34,
    high24h: '$68,500.00',
    low24h: '$66,200.00',
    icon: '₿',
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    price: '$3,521.80',
    change: 1.87,
    high24h: '$3,600.00',
    low24h: '$3,450.00',
    icon: 'Ξ',
  },
  {
    symbol: 'SOL',
    name: 'Solana',
    price: '$142.65',
    change: 5.21,
    high24h: '$148.00',
    low24h: '$135.00',
    icon: '◎',
  },
  {
    symbol: 'BNB',
    name: 'BNB',
    price: '$584.30',
    change: -1.23,
    high24h: '$595.00',
    low24h: '$575.00',
    icon: '⬡',
  },
  {
    symbol: 'XRP',
    name: 'XRP',
    price: '$0.52',
    change: 0.85,
    high24h: '$0.54',
    low24h: '$0.50',
    icon: '✕',
  },
  {
    symbol: 'ADA',
    name: 'Cardano',
    price: '$0.45',
    change: -0.42,
    high24h: '$0.47',
    low24h: '$0.44',
    icon: '₳',
  },
  {
    symbol: 'DOGE',
    name: 'Dogecoin',
    price: '$0.12',
    change: 3.15,
    high24h: '$0.13',
    low24h: '$0.11',
    icon: 'Ð',
  },
  {
    symbol: 'AVAX',
    name: 'Avalanche',
    price: '$35.20',
    change: 2.08,
    high24h: '$36.50',
    low24h: '$34.00',
    icon: '🔺',
  },
]

function TickerCard({ item }: { item: TickerItem }) {
  const isPositive = item.change >= 0

  // Calculate position in 24h range
  const priceNum = parseFloat(item.price.replace(/[$,]/g, ''))
  const highNum = parseFloat(item.high24h.replace(/[$,]/g, ''))
  const lowNum = parseFloat(item.low24h.replace(/[$,]/g, ''))
  const rangePercent =
    highNum !== lowNum ? ((priceNum - lowNum) / (highNum - lowNum)) * 100 : 50

  return (
    <div className="flex flex-col gap-2 px-5 py-4 bg-slate-800/50 rounded-xl border border-slate-700/50 min-w-[240px]">
      {/* Top row: Symbol, price, change */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-slate-700/50 flex items-center justify-center text-lg">
          {item.icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white text-sm">
              {item.symbol}
            </span>
            <span className="text-xs text-slate-500">{item.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-white font-medium">{item.price}</span>
            <span
              className={`flex items-center text-xs font-medium ${isPositive ? 'text-teal-400' : 'text-red-400'}`}
            >
              {isPositive ? (
                <TrendingUp className="w-3 h-3 mr-0.5" />
              ) : (
                <TrendingDown className="w-3 h-3 mr-0.5" />
              )}
              {isPositive ? '+' : ''}
              {item.change.toFixed(2)}%
            </span>
          </div>
        </div>
      </div>

      {/* 24h range bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] text-slate-500">
          <span className="flex items-center gap-0.5">
            <ArrowDown className="w-2.5 h-2.5 text-red-400" />
            24h Low: {item.low24h}
          </span>
          <span className="flex items-center gap-0.5">
            24h High: {item.high24h}
            <ArrowUp className="w-2.5 h-2.5 text-teal-400" />
          </span>
        </div>
        <div className="relative h-1.5 bg-slate-700 rounded-full overflow-hidden">
          <div
            className="absolute left-0 top-0 h-full bg-gradient-to-r from-red-500 via-amber-500 to-teal-500 rounded-full"
            style={{ width: '100%' }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-2 h-2 bg-white rounded-full border-2 border-slate-900 shadow-lg"
            style={{
              left: `calc(${Math.min(Math.max(rangePercent, 0), 100)}% - 4px)`,
            }}
          />
        </div>
      </div>
    </div>
  )
}

export function LiveTicker() {
  const [tickerData, setTickerData] = useState<TickerItem[]>(fallbackData)
  const [isLive, setIsLive] = useState(false)

  useEffect(() => {
    let isMounted = true

    const fetchLivePrices = async () => {
      try {
        const data = await getPopularTickersFn()
        if (!isMounted) return

        if (data && data.length > 0) {
          const formattedData: TickerItem[] = data.map((ticker) => ({
            symbol: ticker.symbol,
            name: ticker.name,
            price: ticker.priceFormatted,
            change: ticker.change24h,
            high24h: `$${ticker.high24h.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            low24h: `$${ticker.low24h.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            icon: ticker.icon,
          }))
          setTickerData(formattedData)
          setIsLive(true)
        }
      } catch {
        // Silently use fallback data - API may be unavailable
        if (isMounted) {
          setIsLive(false)
        }
      }
    }

    void fetchLivePrices()

    // Refresh every 30 seconds
    const interval = setInterval(() => {
      void fetchLivePrices()
    }, 30000)

    return () => {
      isMounted = false
      clearInterval(interval)
    }
  }, [])

  // Double the items for seamless loop
  const doubledData = [...tickerData, ...tickerData]

  return (
    <section className="relative py-6 bg-[#0A0F1C] border-y border-slate-800 overflow-hidden">
      {/* Live indicator */}
      {isLive && (
        <div className="absolute top-2 right-4 z-20 flex items-center gap-1.5 px-2 py-1 rounded-full bg-teal-500/20 border border-teal-500/30">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
          </span>
          <span className="text-[10px] text-teal-400 font-medium">LIVE</span>
        </div>
      )}

      {/* Gradient masks */}
      <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-[#0A0F1C] to-transparent z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-[#0A0F1C] to-transparent z-10" />

      {/* Scrolling ticker */}
      <motion.div
        className="flex gap-4"
        animate={{ x: [0, -50 * tickerData.length * 6] }}
        transition={{
          x: {
            duration: 50,
            repeat: Infinity,
            ease: 'linear',
          },
        }}
      >
        {doubledData.map((item, index) => (
          <TickerCard key={`${item.symbol}-${index}`} item={item} />
        ))}
      </motion.div>
    </section>
  )
}
