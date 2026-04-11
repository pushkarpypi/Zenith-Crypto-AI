import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

const BINANCE_BASE_URL = 'https://api.binance.com'
const FETCH_TIMEOUT = 3000 // 3 seconds timeout - reduced to prevent 524 gateway timeouts

// Helper function to fetch with timeout
async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
): Promise<Response> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT)

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    })
    return response
  } finally {
    clearTimeout(timeoutId)
  }
}

export interface BinancePrice {
  symbol: string
  price: string
  priceChangePercent: string
  highPrice: string
  lowPrice: string
  volume: string
  quoteVolume: string
}

export interface BinanceKline {
  openTime: number
  open: string
  high: string
  low: string
  close: string
  volume: string
  closeTime: number
}

export interface Ticker24h {
  symbol: string
  priceChange: string
  priceChangePercent: string
  weightedAvgPrice: string
  prevClosePrice: string
  lastPrice: string
  lastQty: string
  bidPrice: string
  askPrice: string
  openPrice: string
  highPrice: string
  lowPrice: string
  volume: string
  quoteVolume: string
  openTime: number
  closeTime: number
  count: number
}

// Get current price for a symbol
export const getBinancePriceFn = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ symbol: z.string() }))
  .handler(async ({ data }) => {
    try {
      const response = await fetchWithTimeout(
        `${BINANCE_BASE_URL}/api/v3/ticker/price?symbol=${data.symbol}`,
        {
          headers: {
            Accept: 'application/json',
          },
        },
      )

      if (!response.ok) {
        console.error(`Binance price API returned status: ${response.status}`)
        return getFallbackPrice(data.symbol)
      }

      const result = await response.json()
      return { price: result.price, symbol: result.symbol }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.error('Binance price fetch timeout')
      } else {
        console.error('Binance price fetch error:', error)
      }
      return getFallbackPrice(data.symbol)
    }
  })

// Fallback price data
function getFallbackPrice(symbol: string) {
  const prices: Record<string, string> = {
    BTCUSDT: '67842.50',
    ETHUSDT: '3521.80',
    SOLUSDT: '142.65',
    BNBUSDT: '584.30',
    XRPUSDT: '0.52',
    ADAUSDT: '0.45',
    DOGEUSDT: '0.082',
    AVAXUSDT: '35.42',
  }
  return { price: prices[symbol] || '100.00', symbol }
}

// Get 24h ticker for multiple symbols
export const getBinance24hTickersFn = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ symbols: z.array(z.string()) }).optional())
  .handler(async ({ data }) => {
    try {
      let url = `${BINANCE_BASE_URL}/api/v3/ticker/24hr`

      if (data?.symbols && data.symbols.length > 0) {
        const symbolsParam = JSON.stringify(data.symbols)
        url += `?symbols=${encodeURIComponent(symbolsParam)}`
      }

      const response = await fetchWithTimeout(url, {
        headers: {
          Accept: 'application/json',
        },
      })

      if (!response.ok) {
        console.error(`Binance API returned status: ${response.status}`)
        // Return fallback data instead of throwing
        return getFallbackTickerData(data?.symbols || [])
      }

      const result: Ticker24h[] = await response.json()

      // Filter to only return relevant data
      return result.map((ticker) => ({
        symbol: ticker.symbol,
        price: ticker.lastPrice,
        priceChangePercent: ticker.priceChangePercent,
        highPrice: ticker.highPrice,
        lowPrice: ticker.lowPrice,
        volume: ticker.volume,
        quoteVolume: ticker.quoteVolume,
      }))
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.error('Binance 24h ticker fetch timeout')
      } else {
        console.error('Binance 24h ticker fetch error:', error)
      }
      // Return fallback data instead of throwing
      return getFallbackTickerData(data?.symbols || [])
    }
  })

// Fallback ticker data when API is unavailable
function getFallbackTickerData(symbols: string[]) {
  const fallbackData: Record<
    string,
    {
      symbol: string
      price: string
      priceChangePercent: string
      highPrice: string
      lowPrice: string
      volume: string
      quoteVolume: string
    }
  > = {
    BTCUSDT: {
      symbol: 'BTCUSDT',
      price: '67842.50',
      priceChangePercent: '2.34',
      highPrice: '68500.00',
      lowPrice: '66200.00',
      volume: '28400.00',
      quoteVolume: '28400000000',
    },
    ETHUSDT: {
      symbol: 'ETHUSDT',
      price: '3521.80',
      priceChangePercent: '1.87',
      highPrice: '3600.00',
      lowPrice: '3450.00',
      volume: '12100.00',
      quoteVolume: '12100000000',
    },
    SOLUSDT: {
      symbol: 'SOLUSDT',
      price: '142.65',
      priceChangePercent: '5.21',
      highPrice: '148.00',
      lowPrice: '135.00',
      volume: '2800.00',
      quoteVolume: '2800000000',
    },
    BNBUSDT: {
      symbol: 'BNBUSDT',
      price: '584.30',
      priceChangePercent: '-1.23',
      highPrice: '595.00',
      lowPrice: '575.00',
      volume: '1500.00',
      quoteVolume: '1500000000',
    },
    XRPUSDT: {
      symbol: 'XRPUSDT',
      price: '0.52',
      priceChangePercent: '0.85',
      highPrice: '0.54',
      lowPrice: '0.50',
      volume: '850.00',
      quoteVolume: '850000000',
    },
    ADAUSDT: {
      symbol: 'ADAUSDT',
      price: '0.45',
      priceChangePercent: '-0.42',
      highPrice: '0.47',
      lowPrice: '0.44',
      volume: '420.00',
      quoteVolume: '420000000',
    },
    DOGEUSDT: {
      symbol: 'DOGEUSDT',
      price: '0.082',
      priceChangePercent: '3.15',
      highPrice: '0.085',
      lowPrice: '0.079',
      volume: '680.00',
      quoteVolume: '680000000',
    },
    AVAXUSDT: {
      symbol: 'AVAXUSDT',
      price: '35.42',
      priceChangePercent: '2.78',
      highPrice: '36.50',
      lowPrice: '34.20',
      volume: '320.00',
      quoteVolume: '320000000',
    },
    DOTUSDT: {
      symbol: 'DOTUSDT',
      price: '7.25',
      priceChangePercent: '1.45',
      highPrice: '7.50',
      lowPrice: '7.00',
      volume: '180.00',
      quoteVolume: '180000000',
    },
    MATICUSDT: {
      symbol: 'MATICUSDT',
      price: '0.58',
      priceChangePercent: '-0.68',
      highPrice: '0.60',
      lowPrice: '0.56',
      volume: '240.00',
      quoteVolume: '240000000',
    },
    LINKUSDT: {
      symbol: 'LINKUSDT',
      price: '14.85',
      priceChangePercent: '1.92',
      highPrice: '15.20',
      lowPrice: '14.50',
      volume: '290.00',
      quoteVolume: '290000000',
    },
    LTCUSDT: {
      symbol: 'LTCUSDT',
      price: '72.30',
      priceChangePercent: '0.55',
      highPrice: '74.00',
      lowPrice: '71.00',
      volume: '150.00',
      quoteVolume: '150000000',
    },
  }

  if (symbols.length === 0) {
    return Object.values(fallbackData)
  }

  return symbols.filter((s) => fallbackData[s]).map((s) => fallbackData[s])
}

// Get candlestick/kline data
export const getBinanceKlinesFn = createServerFn({ method: 'GET' })
  .inputValidator(
    z.object({
      symbol: z.string(),
      interval: z.enum([
        '1m',
        '3m',
        '5m',
        '15m',
        '30m',
        '1h',
        '2h',
        '4h',
        '6h',
        '8h',
        '12h',
        '1d',
        '3d',
        '1w',
        '1M',
      ]),
      limit: z.number().min(1).max(1000).optional(),
    }),
  )
  .handler(async ({ data }) => {
    try {
      const limit = data.limit || 100
      const response = await fetchWithTimeout(
        `${BINANCE_BASE_URL}/api/v3/klines?symbol=${data.symbol}&interval=${data.interval}&limit=${limit}`,
        {
          headers: {
            Accept: 'application/json',
          },
        },
      )

      if (!response.ok) {
        console.error(`Binance klines API returned status: ${response.status}`)
        return {
          klines: generateFallbackKlines(data.symbol, limit),
          symbol: data.symbol,
          interval: data.interval,
        }
      }

      const result = await response.json()

      // Transform kline data to a more usable format
      const klines: BinanceKline[] = result.map((k: (string | number)[]) => ({
        openTime: k[0] as number,
        open: k[1] as string,
        high: k[2] as string,
        low: k[3] as string,
        close: k[4] as string,
        volume: k[5] as string,
        closeTime: k[6] as number,
      }))

      return { klines, symbol: data.symbol, interval: data.interval }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.error('Binance klines fetch timeout')
      } else {
        console.error('Binance klines fetch error:', error)
      }
      return {
        klines: generateFallbackKlines(data.symbol, data.limit || 100),
        symbol: data.symbol,
        interval: data.interval,
      }
    }
  })

// Generate fallback kline data when API is unavailable
function generateFallbackKlines(symbol: string, limit: number): BinanceKline[] {
  const basePrices: Record<string, number> = {
    BTCUSDT: 67842.5,
    ETHUSDT: 3521.8,
    SOLUSDT: 142.65,
    BNBUSDT: 584.3,
    XRPUSDT: 0.52,
    ADAUSDT: 0.45,
    DOGEUSDT: 0.082,
    AVAXUSDT: 35.42,
  }

  const basePrice = basePrices[symbol] || 100
  const klines: BinanceKline[] = []
  const now = Date.now()
  const intervalMs = 60 * 60 * 1000 // 1 hour

  let currentPrice = basePrice * 0.95

  for (let i = 0; i < limit; i++) {
    const volatility = 0.01
    const trend = (i / limit) * 0.1
    const noise = (Math.random() - 0.45) * volatility

    const open = currentPrice
    const change = basePrice * (trend + noise)
    const close = open + change
    const high = Math.max(open, close) * (1 + Math.random() * volatility * 0.5)
    const low = Math.min(open, close) * (1 - Math.random() * volatility * 0.5)

    klines.push({
      openTime: now - (limit - i) * intervalMs,
      open: open.toFixed(2),
      high: high.toFixed(2),
      low: low.toFixed(2),
      close: close.toFixed(2),
      volume: (Math.random() * 1000000).toFixed(2),
      closeTime: now - (limit - i - 1) * intervalMs,
    })

    currentPrice = close
  }

  return klines
}

// Get all trading symbols
export const getBinanceSymbolsFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    try {
      const response = await fetchWithTimeout(
        `${BINANCE_BASE_URL}/api/v3/exchangeInfo`,
        {
          headers: {
            Accept: 'application/json',
          },
        },
      )

      if (!response.ok) {
        console.error(`Binance symbols API returned status: ${response.status}`)
        return { symbols: getFallbackSymbols() }
      }

      const result = await response.json()

      // Filter to only USDT pairs and return simplified data
      const symbols = result.symbols
        .filter(
          (s: { quoteAsset: string; status: string }) =>
            s.quoteAsset === 'USDT' && s.status === 'TRADING',
        )
        .map((s: { symbol: string; baseAsset: string }) => ({
          symbol: s.symbol,
          baseAsset: s.baseAsset,
        }))

      return { symbols }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.error('Binance symbols fetch timeout')
      } else {
        console.error('Binance symbols fetch error:', error)
      }
      return { symbols: getFallbackSymbols() }
    }
  },
)

// Fallback symbols list
function getFallbackSymbols() {
  return [
    { symbol: 'BTCUSDT', baseAsset: 'BTC' },
    { symbol: 'ETHUSDT', baseAsset: 'ETH' },
    { symbol: 'BNBUSDT', baseAsset: 'BNB' },
    { symbol: 'SOLUSDT', baseAsset: 'SOL' },
    { symbol: 'XRPUSDT', baseAsset: 'XRP' },
    { symbol: 'ADAUSDT', baseAsset: 'ADA' },
    { symbol: 'DOGEUSDT', baseAsset: 'DOGE' },
    { symbol: 'AVAXUSDT', baseAsset: 'AVAX' },
    { symbol: 'DOTUSDT', baseAsset: 'DOT' },
    { symbol: 'MATICUSDT', baseAsset: 'MATIC' },
    { symbol: 'LINKUSDT', baseAsset: 'LINK' },
    { symbol: 'LTCUSDT', baseAsset: 'LTC' },
  ]
}

// Popular crypto symbols for the ticker
export const POPULAR_SYMBOLS = [
  'BTCUSDT',
  'ETHUSDT',
  'BNBUSDT',
  'SOLUSDT',
  'XRPUSDT',
  'ADAUSDT',
  'DOGEUSDT',
  'AVAXUSDT',
  'DOTUSDT',
  'MATICUSDT',
  'LINKUSDT',
  'LTCUSDT',
]

// Get popular tickers for the live ticker component
export const getPopularTickersFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    try {
      const symbolsParam = JSON.stringify(POPULAR_SYMBOLS)
      const response = await fetchWithTimeout(
        `${BINANCE_BASE_URL}/api/v3/ticker/24hr?symbols=${encodeURIComponent(symbolsParam)}`,
        {
          headers: {
            Accept: 'application/json',
          },
        },
      )

      if (!response.ok) {
        console.error(
          `Binance popular tickers API returned status: ${response.status}`,
        )
        return getPopularTickersFallback()
      }

      const result: Ticker24h[] = await response.json()

      // Map to friendly format with names
      const symbolNames: Record<string, string> = {
        BTCUSDT: 'Bitcoin',
        ETHUSDT: 'Ethereum',
        BNBUSDT: 'BNB',
        SOLUSDT: 'Solana',
        XRPUSDT: 'XRP',
        ADAUSDT: 'Cardano',
        DOGEUSDT: 'Dogecoin',
        AVAXUSDT: 'Avalanche',
        DOTUSDT: 'Polkadot',
        MATICUSDT: 'Polygon',
        LINKUSDT: 'Chainlink',
        LTCUSDT: 'Litecoin',
      }

      const symbolIcons: Record<string, string> = {
        BTCUSDT: '₿',
        ETHUSDT: 'Ξ',
        BNBUSDT: '⬡',
        SOLUSDT: '◎',
        XRPUSDT: '✕',
        ADAUSDT: '₳',
        DOGEUSDT: 'Ð',
        AVAXUSDT: '🔺',
        DOTUSDT: '●',
        MATICUSDT: '⬡',
        LINKUSDT: '⬡',
        LTCUSDT: 'Ł',
      }

      return result.map((ticker) => ({
        symbol: ticker.symbol.replace('USDT', ''),
        name: symbolNames[ticker.symbol] || ticker.symbol,
        icon: symbolIcons[ticker.symbol] || '●',
        price: parseFloat(ticker.lastPrice),
        priceFormatted: `$${parseFloat(ticker.lastPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        change24h: parseFloat(ticker.priceChangePercent),
        high24h: parseFloat(ticker.highPrice),
        low24h: parseFloat(ticker.lowPrice),
        volume: parseFloat(ticker.quoteVolume),
      }))
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.error('Popular tickers fetch timeout')
      } else {
        console.error('Popular tickers fetch error:', error)
      }
      return getPopularTickersFallback()
    }
  },
)

// Fallback data for popular tickers
function getPopularTickersFallback() {
  return [
    {
      symbol: 'BTC',
      name: 'Bitcoin',
      icon: '₿',
      price: 67842.5,
      priceFormatted: '$67,842.50',
      change24h: 2.34,
      high24h: 68500,
      low24h: 66200,
      volume: 28400000000,
    },
    {
      symbol: 'ETH',
      name: 'Ethereum',
      icon: 'Ξ',
      price: 3521.8,
      priceFormatted: '$3,521.80',
      change24h: 1.87,
      high24h: 3600,
      low24h: 3450,
      volume: 12100000000,
    },
    {
      symbol: 'SOL',
      name: 'Solana',
      icon: '◎',
      price: 142.65,
      priceFormatted: '$142.65',
      change24h: 5.21,
      high24h: 148,
      low24h: 135,
      volume: 2800000000,
    },
    {
      symbol: 'BNB',
      name: 'BNB',
      icon: '⬡',
      price: 584.3,
      priceFormatted: '$584.30',
      change24h: -1.23,
      high24h: 595,
      low24h: 575,
      volume: 1500000000,
    },
    {
      symbol: 'XRP',
      name: 'XRP',
      icon: '✕',
      price: 0.52,
      priceFormatted: '$0.52',
      change24h: 0.85,
      high24h: 0.54,
      low24h: 0.5,
      volume: 850000000,
    },
    {
      symbol: 'ADA',
      name: 'Cardano',
      icon: '₳',
      price: 0.45,
      priceFormatted: '$0.45',
      change24h: -0.42,
      high24h: 0.47,
      low24h: 0.44,
      volume: 420000000,
    },
    {
      symbol: 'DOGE',
      name: 'Dogecoin',
      icon: 'Ð',
      price: 0.082,
      priceFormatted: '$0.08',
      change24h: 3.15,
      high24h: 0.085,
      low24h: 0.079,
      volume: 680000000,
    },
    {
      symbol: 'AVAX',
      name: 'Avalanche',
      icon: '🔺',
      price: 35.42,
      priceFormatted: '$35.42',
      change24h: 2.78,
      high24h: 36.5,
      low24h: 34.2,
      volume: 320000000,
    },
  ]
}
