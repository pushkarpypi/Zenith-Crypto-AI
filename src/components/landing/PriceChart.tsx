import { useState, useEffect } from 'react'
import { motion } from 'motion/react'
import {
  TrendingUp,
  TrendingDown,
  ArrowUp,
  ArrowDown,
  CandlestickChart,
  AreaChart,
  Clock,
  Wifi,
  WifiOff,
} from 'lucide-react'
import {
  getBinanceKlinesFn,
  getBinance24hTickersFn,
} from '@/server/functions/binance'

type TimeFrame = '15m' | '30m' | '1h' | '1d' | '1M'
type ChartType = 'candle' | 'area'

interface PriceData {
  time: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

interface AssetInfo {
  symbol: string
  binanceSymbol: string
  name: string
  price: number
  change24h: number
  high24h: number
  low24h: number
  marketCap: string
  volume24h: string
}

const assets: AssetInfo[] = [
  {
    symbol: 'BTC',
    binanceSymbol: 'BTCUSDT',
    name: 'Bitcoin',
    price: 67842.5,
    change24h: 2.34,
    high24h: 68500,
    low24h: 66200,
    marketCap: '$1.33T',
    volume24h: '$28.4B',
  },
  {
    symbol: 'ETH',
    binanceSymbol: 'ETHUSDT',
    name: 'Ethereum',
    price: 3521.8,
    change24h: 1.87,
    high24h: 3600,
    low24h: 3450,
    marketCap: '$423B',
    volume24h: '$12.1B',
  },
  {
    symbol: 'SOL',
    binanceSymbol: 'SOLUSDT',
    name: 'Solana',
    price: 142.65,
    change24h: 5.21,
    high24h: 148,
    low24h: 135,
    marketCap: '$63.2B',
    volume24h: '$2.8B',
  },
  {
    symbol: 'BNB',
    binanceSymbol: 'BNBUSDT',
    name: 'BNB',
    price: 584.3,
    change24h: -1.23,
    high24h: 595,
    low24h: 575,
    marketCap: '$87B',
    volume24h: '$1.5B',
  },
]

const timeframes: {
  value: TimeFrame
  label: string
  binanceInterval: '15m' | '30m' | '1h' | '1d' | '1M'
}[] = [
  { value: '15m', label: '15m', binanceInterval: '15m' },
  { value: '30m', label: '30m', binanceInterval: '30m' },
  { value: '1h', label: '1H', binanceInterval: '1h' },
  { value: '1d', label: '1D', binanceInterval: '1d' },
  { value: '1M', label: '1M', binanceInterval: '1M' },
]

function CandlestickChartSVG({
  data,
  width,
  height,
}: {
  data: PriceData[]
  width: number
  height: number
}) {
  const padding = { top: 20, right: 20, bottom: 30, left: 60 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom

  const minPrice = Math.min(...data.map((d) => d.low)) * 0.998
  const maxPrice = Math.max(...data.map((d) => d.high)) * 1.002
  const priceRange = maxPrice - minPrice

  const candleWidth = (chartWidth / data.length) * 0.7
  const candleGap = (chartWidth / data.length) * 0.3

  const scaleY = (price: number) =>
    chartHeight - ((price - minPrice) / priceRange) * chartHeight

  // Generate price labels
  const priceLabels = []
  const labelCount = 5
  for (let i = 0; i <= labelCount; i++) {
    const price = minPrice + (priceRange * i) / labelCount
    priceLabels.push({ price, y: scaleY(price) })
  }

  return (
    <svg width={width} height={height} className="overflow-visible">
      <defs>
        <linearGradient id="greenGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id="redGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#EF4444" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0.4" />
        </linearGradient>
      </defs>

      <g transform={`translate(${padding.left}, ${padding.top})`}>
        {/* Grid lines */}
        {priceLabels.map((label, i) => (
          <g key={i}>
            <line
              x1={0}
              y1={label.y}
              x2={chartWidth}
              y2={label.y}
              stroke="rgba(255,255,255,0.05)"
              strokeDasharray="4,4"
            />
            <text
              x={-10}
              y={label.y + 4}
              textAnchor="end"
              className="fill-slate-500 text-[10px]"
            >
              $
              {label.price.toLocaleString(undefined, {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              })}
            </text>
          </g>
        ))}

        {/* Candlesticks */}
        {data.map((candle, i) => {
          const x = i * (candleWidth + candleGap) + candleGap / 2
          const isGreen = candle.close >= candle.open
          const bodyTop = scaleY(Math.max(candle.open, candle.close))
          const bodyBottom = scaleY(Math.min(candle.open, candle.close))
          const bodyHeight = Math.max(bodyBottom - bodyTop, 1)

          return (
            <g key={i}>
              {/* Wick */}
              <line
                x1={x + candleWidth / 2}
                y1={scaleY(candle.high)}
                x2={x + candleWidth / 2}
                y2={scaleY(candle.low)}
                stroke={isGreen ? '#10B981' : '#EF4444'}
                strokeWidth={1}
              />
              {/* Body */}
              <motion.rect
                initial={{ height: 0, y: bodyBottom }}
                animate={{ height: bodyHeight, y: bodyTop }}
                transition={{ duration: 0.3, delay: i * 0.01 }}
                x={x}
                width={candleWidth}
                fill={isGreen ? 'url(#greenGradient)' : 'url(#redGradient)'}
                rx={1}
              />
            </g>
          )
        })}
      </g>
    </svg>
  )
}

function AreaChartSVG({
  data,
  width,
  height,
}: {
  data: PriceData[]
  width: number
  height: number
}) {
  const padding = { top: 20, right: 20, bottom: 30, left: 60 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom

  const prices = data.map((d) => d.close)
  const minPrice = Math.min(...prices) * 0.998
  const maxPrice = Math.max(...prices) * 1.002
  const priceRange = maxPrice - minPrice

  const scaleX = (i: number) => (i / (data.length - 1)) * chartWidth
  const scaleY = (price: number) =>
    chartHeight - ((price - minPrice) / priceRange) * chartHeight

  // Generate path
  const linePath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${scaleX(i)} ${scaleY(d.close)}`)
    .join(' ')
  const areaPath = `${linePath} L ${chartWidth} ${chartHeight} L 0 ${chartHeight} Z`

  // Price labels
  const priceLabels = []
  const labelCount = 5
  for (let i = 0; i <= labelCount; i++) {
    const price = minPrice + (priceRange * i) / labelCount
    priceLabels.push({ price, y: scaleY(price) })
  }

  const isPositive = data[data.length - 1].close >= data[0].close

  return (
    <svg width={width} height={height} className="overflow-visible">
      <defs>
        <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop
            offset="0%"
            stopColor={isPositive ? '#10B981' : '#EF4444'}
            stopOpacity="0.3"
          />
          <stop
            offset="100%"
            stopColor={isPositive ? '#10B981' : '#EF4444'}
            stopOpacity="0"
          />
        </linearGradient>
      </defs>

      <g transform={`translate(${padding.left}, ${padding.top})`}>
        {/* Grid lines */}
        {priceLabels.map((label, i) => (
          <g key={i}>
            <line
              x1={0}
              y1={label.y}
              x2={chartWidth}
              y2={label.y}
              stroke="rgba(255,255,255,0.05)"
              strokeDasharray="4,4"
            />
            <text
              x={-10}
              y={label.y + 4}
              textAnchor="end"
              className="fill-slate-500 text-[10px]"
            >
              $
              {label.price.toLocaleString(undefined, {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              })}
            </text>
          </g>
        ))}

        {/* Area fill */}
        <motion.path
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          d={areaPath}
          fill="url(#areaGradient)"
        />

        {/* Line */}
        <motion.path
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1, ease: 'easeOut' }}
          d={linePath}
          fill="none"
          stroke={isPositive ? '#10B981' : '#EF4444'}
          strokeWidth={2}
        />

        {/* Current price dot */}
        <motion.circle
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.8 }}
          cx={chartWidth}
          cy={scaleY(data[data.length - 1].close)}
          r={4}
          fill={isPositive ? '#10B981' : '#EF4444'}
        />
      </g>
    </svg>
  )
}

// Generate mock data as fallback
function generateMockData(basePrice: number): PriceData[] {
  const points = 48
  const data: PriceData[] = []
  let currentPrice = basePrice * 0.95

  for (let i = 0; i < points; i++) {
    const volatility = 0.01
    const trend = (i / points) * 0.1
    const noise = (Math.random() - 0.45) * volatility

    const open = currentPrice
    const change = basePrice * (trend + noise)
    const close = open + change
    const high = Math.max(open, close) * (1 + Math.random() * volatility * 0.5)
    const low = Math.min(open, close) * (1 - Math.random() * volatility * 0.5)

    data.push({
      time: `${i}`,
      open,
      high,
      low,
      close,
      volume: Math.random() * 1000000,
    })

    currentPrice = close
  }

  return data
}

export function PriceChart() {
  const [selectedAsset, setSelectedAsset] = useState(assets[0])
  const [timeframe, setTimeframe] = useState<TimeFrame>('1h')
  const [chartType, setChartType] = useState<ChartType>('candle')
  const [chartData, setChartData] = useState<PriceData[]>(() =>
    generateMockData(selectedAsset.price),
  )
  const [liveAssetData, setLiveAssetData] = useState<AssetInfo>(selectedAsset)
  const [isLive, setIsLive] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Fetch kline data
  useEffect(() => {
    let isMounted = true

    const fetchKlines = async () => {
      setIsLoading(true)
      try {
        const tf = timeframes.find((t) => t.value === timeframe)
        const result = await getBinanceKlinesFn({
          data: {
            symbol: selectedAsset.binanceSymbol,
            interval: tf?.binanceInterval || '1h',
            limit: 48,
          },
        })

        if (!isMounted) return

        const formattedData: PriceData[] = result.klines.map((k) => ({
          time: k.openTime.toString(),
          open: parseFloat(k.open),
          high: parseFloat(k.high),
          low: parseFloat(k.low),
          close: parseFloat(k.close),
          volume: parseFloat(k.volume),
        }))

        setChartData(formattedData)
        setIsLive(true)
      } catch {
        // Silently use fallback data - API may be unavailable
        if (isMounted) {
          setChartData(generateMockData(selectedAsset.price))
          setIsLive(false)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void fetchKlines()

    return () => {
      isMounted = false
    }
  }, [selectedAsset.binanceSymbol, timeframe, selectedAsset.price])

  // Fetch 24h ticker data
  useEffect(() => {
    let isMounted = true

    const fetchTicker = async () => {
      try {
        const result = await getBinance24hTickersFn({
          data: { symbols: [selectedAsset.binanceSymbol] },
        })

        if (!isMounted) return

        if (result.length > 0) {
          const ticker = result[0]
          setLiveAssetData({
            ...selectedAsset,
            price: parseFloat(ticker.price),
            change24h: parseFloat(ticker.priceChangePercent),
            high24h: parseFloat(ticker.highPrice),
            low24h: parseFloat(ticker.lowPrice),
            volume24h: `$${(parseFloat(ticker.quoteVolume) / 1e9).toFixed(2)}B`,
          })
        }
      } catch {
        // Silently use fallback data - API may be unavailable
      }
    }

    void fetchTicker()
    const interval = setInterval(() => {
      void fetchTicker()
    }, 15000)

    return () => {
      isMounted = false
      clearInterval(interval)
    }
  }, [selectedAsset])

  const rangePercent =
    ((liveAssetData.price - liveAssetData.low24h) /
      (liveAssetData.high24h - liveAssetData.low24h)) *
    100
  const isPositive = liveAssetData.change24h >= 0

  return (
    <section className="py-24 bg-gradient-to-b from-[#0D1321] to-[#0A0F1C]">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-medium mb-4">
            Live Market Data
          </span>
          <h2
            className="text-4xl md:text-5xl font-bold text-white mb-4"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Real-Time Price Charts
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Professional charting with multiple timeframes. Analyze trends
            before you trade.
          </p>
        </motion.div>

        {/* Chart container */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="rounded-2xl bg-slate-800/30 border border-slate-700/50 overflow-hidden"
        >
          {/* Chart header */}
          <div className="p-4 md:p-6 border-b border-slate-700/50">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Asset selector */}
              <div className="flex items-center gap-4">
                <div className="flex gap-2">
                  {assets.map((asset) => (
                    <button
                      key={asset.symbol}
                      onClick={() => setSelectedAsset(asset)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        selectedAsset.symbol === asset.symbol
                          ? 'bg-teal-500/20 text-teal-400 border border-teal-500/30'
                          : 'bg-slate-700/30 text-slate-400 border border-transparent hover:bg-slate-700/50'
                      }`}
                    >
                      {asset.symbol}
                    </button>
                  ))}
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-3">
                {/* Live indicator */}
                <div
                  className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs ${
                    isLive
                      ? 'bg-teal-500/20 text-teal-400'
                      : 'bg-slate-500/20 text-slate-400'
                  }`}
                >
                  {isLive ? (
                    <Wifi className="w-3 h-3" />
                  ) : (
                    <WifiOff className="w-3 h-3" />
                  )}
                  {isLive ? 'Live' : 'Demo'}
                </div>

                {/* Chart type toggle */}
                <div className="flex rounded-lg bg-slate-700/30 p-1">
                  <button
                    onClick={() => setChartType('candle')}
                    className={`p-2 rounded-md transition-all ${
                      chartType === 'candle'
                        ? 'bg-slate-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title="Candlestick"
                  >
                    <CandlestickChart className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setChartType('area')}
                    className={`p-2 rounded-md transition-all ${
                      chartType === 'area'
                        ? 'bg-slate-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title="Area"
                  >
                    <AreaChart className="w-4 h-4" />
                  </button>
                </div>

                {/* Timeframe selector */}
                <div className="flex rounded-lg bg-slate-700/30 p-1">
                  {timeframes.map((tf) => (
                    <button
                      key={tf.value}
                      onClick={() => setTimeframe(tf.value)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                        timeframe === tf.value
                          ? 'bg-teal-500 text-black'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {tf.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Asset info row */}
            <div className="mt-4 flex flex-wrap items-center gap-6">
              <div>
                <p
                  className="text-2xl md:text-3xl font-bold text-white"
                  style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  $
                  {liveAssetData.price.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
                <p
                  className={`flex items-center gap-1 text-sm font-medium ${isPositive ? 'text-teal-400' : 'text-red-400'}`}
                >
                  {isPositive ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  {isPositive ? '+' : ''}
                  {liveAssetData.change24h.toFixed(2)}% (24h)
                </p>
              </div>

              <div className="h-10 w-px bg-slate-700 hidden md:block" />

              <div className="flex gap-6 text-sm">
                <div>
                  <p className="text-slate-500">Market Cap</p>
                  <p className="text-white font-medium">
                    {liveAssetData.marketCap}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">24h Volume</p>
                  <p className="text-white font-medium">
                    {liveAssetData.volume24h}
                  </p>
                </div>
              </div>
            </div>

            {/* 24h range */}
            <div className="mt-4 max-w-md">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span className="flex items-center gap-1">
                  <ArrowDown className="w-3 h-3 text-red-400" />
                  24h Low: ${liveAssetData.low24h.toLocaleString()}
                </span>
                <span className="flex items-center gap-1">
                  24h High: ${liveAssetData.high24h.toLocaleString()}
                  <ArrowUp className="w-3 h-3 text-teal-400" />
                </span>
              </div>
              <div className="relative h-2 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="absolute left-0 top-0 h-full bg-gradient-to-r from-red-500 via-amber-500 to-teal-500 rounded-full"
                  style={{ width: '100%' }}
                />
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full border-2 border-slate-900 shadow-lg"
                  style={{
                    left: `calc(${Math.min(Math.max(rangePercent, 0), 100)}% - 6px)`,
                  }}
                />
              </div>
              <p className="text-xs text-slate-500 mt-1 text-center">
                {rangePercent.toFixed(1)}% from 24h low
              </p>
            </div>
          </div>

          {/* Chart area */}
          <div className="p-4 md:p-6 relative">
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50 z-10">
                <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
            <div className="w-full h-[300px] md:h-[400px]">
              {chartType === 'candle' ? (
                <CandlestickChartSVG
                  data={chartData}
                  width={800}
                  height={400}
                />
              ) : (
                <AreaChartSVG data={chartData} width={800} height={400} />
              )}
            </div>
          </div>

          {/* Chart footer */}
          <div className="px-4 md:px-6 py-3 bg-slate-900/50 border-t border-slate-700/50">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5" />
                <span>Data updates every 15 seconds</span>
              </div>
              <span>
                {isLive
                  ? 'Powered by Binance API'
                  : 'Demo data — Connect API for live prices'}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
