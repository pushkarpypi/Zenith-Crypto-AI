import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { authMiddleware } from './auth'
import { getBinance24hTickersFn, getBinanceKlinesFn } from './binance'
import { callAIText } from '../lib/ai-client'

interface AISignalAnalysis {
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


// Map timeframe to valid Binance klines interval
function mapTimeframeToInterval(
  timeframe: string,
): '15m' | '30m' | '1h' | '2h' | '4h' | '6h' | '12h' | '1d' {
  const mapping: Record<
    string,
    '15m' | '30m' | '1h' | '2h' | '4h' | '6h' | '12h' | '1d'
  > = {
    '15m': '15m',
    '1h': '1h',
    '4h': '4h',
    '1d': '1d',
  }
  return mapping[timeframe] ?? '1h'
}

// Generate AI trading signal using Gemini
export const generateAISignalFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      asset: z.string(),
      timeframe: z.enum(['15m', '1h', '4h', '1d']),
    }),
  )
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const symbol = data.asset.toUpperCase() + 'USDT'
    const interval = mapTimeframeToInterval(data.timeframe)

    const [tickerData, klineData] = await Promise.all([
      getBinance24hTickersFn({ data: { symbols: [symbol] } }),
      getBinanceKlinesFn({ data: { symbol, interval, limit: 100 } }),
    ])

    const ticker = tickerData[0]
    const klines = klineData.klines

    const closes = klines.map((k) => parseFloat(k.close))
    const currentPrice = parseFloat(ticker.price)
    const rsi = calculateRSI(closes, 14)
    const ema20 = calculateEMA(closes, 20)
    const ema50 = calculateEMA(closes, 50)
    const highs = klines.map((k) => parseFloat(k.high))
    const lows = klines.map((k) => parseFloat(k.low))
    const resistance = Math.max(...highs.slice(-20))
    const support = Math.min(...lows.slice(-20))

    const marketContext = `
Asset: ${data.asset}/USDT
Current Price: $${currentPrice.toLocaleString()}
24h Change: ${ticker.priceChangePercent}%
24h High: $${ticker.highPrice}
24h Low: $${ticker.lowPrice}
24h Volume: $${(parseFloat(ticker.quoteVolume) / 1e6).toFixed(2)}M

Technical Indicators:
- RSI (14): ${rsi.toFixed(2)}
- EMA 20: $${ema20.toFixed(2)} (Price ${currentPrice > ema20 ? 'above' : 'below'})
- EMA 50: $${ema50.toFixed(2)} (Price ${currentPrice > ema50 ? 'above' : 'below'})
- Recent Support: $${support.toFixed(2)}
- Recent Resistance: $${resistance.toFixed(2)}

Recent Price Action (last 10 candles):
${klines
  .slice(-10)
  .map(
    (k) =>
      `O:${parseFloat(k.open).toFixed(2)} H:${parseFloat(k.high).toFixed(2)} L:${parseFloat(k.low).toFixed(2)} C:${parseFloat(k.close).toFixed(2)}`,
  )
  .join('\n')}
`

    const systemPrompt = `You are an expert cryptocurrency trading analyst powered by Google Gemini. Analyze the provided market data and generate a trading signal. Be conservative with risk management.

Your response must be valid JSON with this exact structure (no markdown, no code blocks, raw JSON only):
{
    "direction": "long",
    "confidence": 72,
    "entryPrice": 67800,
    "stopLoss": 65900,
    "takeProfit1": 70000,
    "takeProfit2": 72500,
    "takeProfit3": null,
    "leverage": 3,
    "riskLevel": "medium",
    "rationale": "detailed analysis explanation",
    "technicalSummary": {
        "rsi": "neutral",
        "trend": "bullish",
        "momentum": "strong"
    },
    "sentiment": "bullish"
}

Rules:
- direction must be exactly: "long", "short", or "neutral"
- confidence is an integer 0-100
- Stop loss should be 1-3% from entry for crypto
- Take profit targets should have good risk/reward (minimum 1:1.5)
- Leverage should match risk level (low risk = 1-5x, medium = 5-10x, high = 10-20x)
- If market is unclear, recommend "neutral" with low confidence
- Always explain your reasoning in the rationale
- Return ONLY raw JSON, no markdown code blocks`

    const userPrompt = `Analyze this ${data.timeframe} timeframe data for ${data.asset} and generate a trading signal:\n\n${marketContext}`

    const aiResponse = await callAIText({ systemPrompt, prompt: userPrompt, maxTokens: 1500, temperature: 0.7 })

    let analysis: AISignalAnalysis
    try {
      const jsonStr = aiResponse
        .replace(/```json\s*/gi, '')
        .replace(/```\s*/gi, '')
        .trim()
      const parsed = JSON.parse(jsonStr) as {
        direction?: string
        confidence?: number
        entryPrice?: number
        stopLoss?: number
        takeProfit1?: number
        takeProfit2?: number | null
        takeProfit3?: number | null
        leverage?: number
        riskLevel?: string
        rationale?: string
        technicalSummary?: { trend?: string; momentum?: string }
        sentiment?: string
      }

      analysis = {
        asset: data.asset.toUpperCase(),
        direction:
          (parsed.direction as 'long' | 'short' | 'neutral') ?? 'neutral',
        confidence: Number(parsed.confidence) || 40,
        entryPrice: Number(parsed.entryPrice) || currentPrice,
        stopLoss: Number(parsed.stopLoss) || currentPrice * 0.97,
        takeProfit1: Number(parsed.takeProfit1) || currentPrice * 1.03,
        takeProfit2: parsed.takeProfit2 ? Number(parsed.takeProfit2) : null,
        takeProfit3: parsed.takeProfit3 ? Number(parsed.takeProfit3) : null,
        leverage: Number(parsed.leverage) || 1,
        timeframe: data.timeframe,
        riskLevel: (parsed.riskLevel as 'low' | 'medium' | 'high') ?? 'medium',
        rationale: String(parsed.rationale || 'Analysis complete.'),
        technicalIndicators: {
          rsi,
          macd: String(parsed.technicalSummary?.trend || 'neutral'),
          ema: currentPrice > ema20 ? 'bullish' : 'bearish',
          support,
          resistance,
        },
        sentiment: String(parsed.sentiment || 'neutral'),
      }
    } catch (parseError) {
      console.error(
        'Failed to parse Gemini response:',
        parseError,
        '\nRaw:',
        aiResponse,
      )
      analysis = {
        asset: data.asset.toUpperCase(),
        direction: 'neutral',
        confidence: 30,
        entryPrice: currentPrice,
        stopLoss: currentPrice * 0.97,
        takeProfit1: currentPrice * 1.03,
        takeProfit2: null,
        takeProfit3: null,
        leverage: 1,
        timeframe: data.timeframe,
        riskLevel: 'low',
        rationale:
          'Unable to parse AI analysis. Market conditions unclear. Consider waiting for a better setup.',
        technicalIndicators: {
          rsi,
          macd: 'neutral',
          ema: currentPrice > ema20 ? 'bullish' : 'bearish',
          support,
          resistance,
        },
        sentiment: 'neutral',
      }
    }

    return { analysis, rawResponse: aiResponse }
  })

// Get AI market analysis using Gemini
export const getAIMarketAnalysisFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ assets: z.array(z.string()) }))
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const symbols = data.assets.map((a) => a.toUpperCase() + 'USDT')
    const tickerData = await getBinance24hTickersFn({ data: { symbols } })

    const marketSummary = tickerData.map((t) => ({
      symbol: t.symbol.replace('USDT', ''),
      price: t.price,
      change: t.priceChangePercent,
    }))

    const systemPrompt = `You are a cryptocurrency market analyst powered by Google Gemini. Provide a brief market overview and identify top opportunities.

Respond with raw JSON only (no markdown):
{
    "marketSentiment": "bullish",
    "summary": "2-3 sentence market overview",
    "topOpportunities": [
        {
            "asset": "BTC",
            "direction": "long",
            "reason": "brief reason"
        }
    ],
    "riskWarnings": ["warning1"]
}`

    const userPrompt = `Current market data:\n${marketSummary.map((m) => `${m.symbol}: $${m.price} (${m.change}%)`).join('\n')}\n\nProvide market analysis.`

    try {
      const aiResponse = await callAIText({ systemPrompt, prompt: userPrompt, maxTokens: 800, temperature: 0.5 })
      const jsonStr = aiResponse
        .replace(/```json\s*/gi, '')
        .replace(/```\s*/gi, '')
        .trim()
      const parsed = JSON.parse(jsonStr) as {
        marketSentiment?: string
        summary?: string
        topOpportunities?: Array<{
          asset: string
          direction: string
          reason: string
        }>
        riskWarnings?: string[]
      }
      return { analysis: parsed, marketData: marketSummary }
    } catch {
      return {
        analysis: {
          marketSentiment: 'neutral',
          summary: 'Market analysis temporarily unavailable.',
          topOpportunities: [],
          riskWarnings: ['Always do your own research before trading.'],
        },
        marketData: marketSummary,
      }
    }
  })

// Helper: RSI calculation
function calculateRSI(prices: number[], period: number): number {
  if (prices.length < period + 1) return 50
  let gains = 0
  let losses = 0
  for (let i = prices.length - period; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1]
    if (change > 0) gains += change
    else losses -= change
  }
  const avgGain = gains / period
  const avgLoss = losses / period
  if (avgLoss === 0) return 100
  const rs = avgGain / avgLoss
  return 100 - 100 / (1 + rs)
}

// Helper: EMA calculation
function calculateEMA(prices: number[], period: number): number {
  if (prices.length < period) return prices[prices.length - 1]
  const multiplier = 2 / (period + 1)
  let ema = prices.slice(0, period).reduce((a, b) => a + b, 0) / period
  for (let i = period; i < prices.length; i++) {
    ema = (prices[i] - ema) * multiplier + ema
  }
  return ema
}
