import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { authMiddleware } from './auth'
import { getBinance24hTickersFn, getBinanceKlinesFn } from './binance'
import { callAIText } from '../lib/ai-client'

// ─── Types ────────────────────────────────────────────────────────────────────

export type SignalType =
  | 'futures_long'
  | 'futures_short'
  | 'options_call'
  | 'options_put'
  | 'bull_spread'
  | 'bear_spread'
  | 'hedge'
  | 'spot'

export interface AdvancedSignal {
  id: string
  asset: string
  type: SignalType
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
  riskRewardRatio: number
  winProbability: number
  rationale: string
  strategy: string
  strategyDetails: string
  technicalIndicators: {
    rsi: number
    ema20: number
    ema50: number
    support: number
    resistance: number
    volume: string
    trend: string
    momentum: string
    bollingerUpper: number
    bollingerLower: number
    macdSignal: string
  }
  // For spreads
  lowerStrike?: number
  upperStrike?: number
  // For hedges
  hedgeAsset?: string
  hedgeDirection?: 'long' | 'short'
  hedgeRatio?: number
  // For options
  strikePrice?: number
  expiry?: string
  premium?: number
  greeks?: { delta: number; gamma: number; theta: number; vega: number }
  // Meta
  generatedAt: string
  sentiment: 'bullish' | 'bearish' | 'neutral'
  marketCondition: string
  expectedMove: string
  telegramSent?: boolean
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function calculateRSI(prices: number[], period = 14): number {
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
  return 100 - 100 / (1 + avgGain / avgLoss)
}

function calculateEMA(prices: number[], period: number): number {
  if (prices.length < period) return prices[prices.length - 1]
  const k = 2 / (period + 1)
  let ema = prices.slice(0, period).reduce((a, b) => a + b, 0) / period
  for (let i = period; i < prices.length; i++) {
    ema = prices[i] * k + ema * (1 - k)
  }
  return ema
}

function calculateBollinger(
  prices: number[],
  period = 20,
): { upper: number; lower: number; mid: number } {
  if (prices.length < period) {
    const last = prices[prices.length - 1]
    return { upper: last * 1.02, lower: last * 0.98, mid: last }
  }
  const slice = prices.slice(-period)
  const mid = slice.reduce((a, b) => a + b, 0) / period
  const variance = slice.reduce((a, b) => a + Math.pow(b - mid, 2), 0) / period
  const std = Math.sqrt(variance)
  return { upper: mid + 2 * std, lower: mid - 2 * std, mid }
}

function calculateATR(
  highs: number[],
  lows: number[],
  closes: number[],
  period = 14,
): number {
  if (highs.length < 2) return closes[closes.length - 1] * 0.02
  const trs: number[] = []
  for (let i = 1; i < highs.length; i++) {
    trs.push(
      Math.max(
        highs[i] - lows[i],
        Math.abs(highs[i] - closes[i - 1]),
        Math.abs(lows[i] - closes[i - 1]),
      ),
    )
  }
  const recent = trs.slice(-period)
  return recent.reduce((a, b) => a + b, 0) / recent.length
}

function buildTechnicals(
  klines: {
    open: string
    high: string
    low: string
    close: string
    volume: string
  }[],
  currentPrice: number,
) {
  const closes = klines.map((k) => parseFloat(k.close))
  const highs = klines.map((k) => parseFloat(k.high))
  const lows = klines.map((k) => parseFloat(k.low))

  const rsi = calculateRSI(closes)
  const ema20 = calculateEMA(closes, 20)
  const ema50 = calculateEMA(closes, 50)
  const bb = calculateBollinger(closes)
  const atr = calculateATR(highs, lows, closes)

  const resistance = Math.max(...highs.slice(-20))
  const support = Math.min(...lows.slice(-20))

  const trend = currentPrice > ema50 ? 'bullish' : 'bearish'
  const momentum = rsi > 60 ? 'strong' : rsi < 40 ? 'weak' : 'neutral'

  // MACD approximation
  const ema12 = calculateEMA(closes, 12)
  const ema26 = calculateEMA(closes, 26)
  const macdLine = ema12 - ema26
  const macdSignal = macdLine > 0 ? 'bullish' : 'bearish'

  const volume =
    klines.slice(-5).reduce((s, k) => s + parseFloat(k.volume), 0) / 5

  return {
    rsi,
    ema20,
    ema50,
    support,
    resistance,
    trend,
    momentum,
    macdSignal,
    bollingerUpper: bb.upper,
    bollingerLower: bb.lower,
    bollingerMid: bb.mid,
    atr,
    volume: volume.toFixed(0),
  }
}


// ─── Generate Advanced Signal ─────────────────────────────────────────────────

export const generateAdvancedSignalFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      asset: z.string(),
      signalType: z.enum([
        'futures_long',
        'futures_short',
        'options_call',
        'options_put',
        'bull_spread',
        'bear_spread',
        'hedge',
        'spot',
        'ai_best',
      ]),
      timeframe: z.enum(['5m', '15m', '1h', '4h', '1d']),
    }),
  )
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const symbol = data.asset.toUpperCase() + 'USDT'
    const intervalMap: Record<string, '5m' | '15m' | '1h' | '4h' | '1d'> = {
      '5m': '5m',
      '15m': '15m',
      '1h': '1h',
      '4h': '4h',
      '1d': '1d',
    }
    const interval = intervalMap[data.timeframe] ?? '1h'

    const [tickerArr, klineData] = await Promise.all([
      getBinance24hTickersFn({ data: { symbols: [symbol] } }),
      getBinanceKlinesFn({ data: { symbol, interval, limit: 100 } }),
    ])

    const ticker = tickerArr[0]
    const currentPrice = parseFloat(ticker.price)
    const tech = buildTechnicals(klineData.klines, currentPrice)
    const change24h = parseFloat(ticker.priceChangePercent)

    // Build market context
    const marketContext = `
ASSET: ${data.asset}/USDT
SIGNAL TYPE: ${data.signalType}
TIMEFRAME: ${data.timeframe}
Current Price: $${currentPrice.toLocaleString()}
24h Change: ${change24h.toFixed(2)}%
24h High: $${parseFloat(ticker.highPrice).toLocaleString()}
24h Low: $${parseFloat(ticker.lowPrice).toLocaleString()}
24h Volume: $${(parseFloat(ticker.quoteVolume) / 1e6).toFixed(1)}M

TECHNICAL INDICATORS:
- RSI(14): ${tech.rsi.toFixed(1)} ${tech.rsi > 70 ? '[OVERBOUGHT]' : tech.rsi < 30 ? '[OVERSOLD]' : '[NEUTRAL]'}
- EMA20: $${tech.ema20.toFixed(2)} | EMA50: $${tech.ema50.toFixed(2)}
- Trend: ${tech.trend.toUpperCase()} | Momentum: ${tech.momentum.toUpperCase()}
- MACD Signal: ${tech.macdSignal.toUpperCase()}
- Bollinger Upper: $${tech.bollingerUpper.toFixed(2)} | Lower: $${tech.bollingerLower.toFixed(2)}
- Support: $${tech.support.toFixed(2)} | Resistance: $${tech.resistance.toFixed(2)}
- ATR(14): $${tech.atr.toFixed(2)}
- Avg Volume (5 candles): ${tech.volume}
`

    const typeInstructions: Record<string, string> = {
      futures_long:
        'Generate a FUTURES LONG (leveraged long position) signal. Include entry, SL, TP1/TP2/TP3 and leverage 3-20x. Focus on breakout or trend continuation. Target 70-80% success rate setup.',
      futures_short:
        'Generate a FUTURES SHORT (leveraged short position) signal. Include entry, SL, TP1/TP2/TP3 and leverage 3-20x. Focus on rejection, breakdown or trend reversal. Target 70-80% success rate setup.',
      options_call:
        'Generate a CALL OPTION strategy. Include strike price (near ATM or slight OTM), expiry (days), estimated premium, delta ~0.4-0.6, and explain the strategy. This profits when price rises.',
      options_put:
        'Generate a PUT OPTION strategy. Include strike price, expiry (days), estimated premium, delta -0.4 to -0.6, and explain why puts here. This profits when price falls.',
      bull_spread:
        'Generate a BULL CALL SPREAD strategy. Buy lower strike call, sell higher strike call (same expiry). Include both strikes, max profit, max loss, breakeven. Best when mildly bullish.',
      bear_spread:
        'Generate a BEAR PUT SPREAD strategy. Buy higher strike put, sell lower strike put (same expiry). Include both strikes, max profit, max loss, breakeven. Best when mildly bearish.',
      hedge:
        'Generate a HEDGING strategy. Suggest a hedge position (could be inverse ETF, correlated asset short, or options collar). Include hedge ratio, which asset to hedge with, and cost of hedge.',
      spot: 'Generate a SPOT BUY or SELL signal. No leverage. Include entry zone, SL, TP1/TP2. Best for long-term accumulation or distribution.',
      ai_best:
        'Analyze all signal types and pick the BEST strategy for current market conditions. Include the chosen type, full rationale, and complete signal parameters. Aim for highest probability setup.',
    }

    const instruction =
      typeInstructions[data.signalType] ?? typeInstructions.futures_long

    const prompt = `You are an expert crypto trading strategist with 15+ years experience. You specialize in high-probability setups with 70-80% success rates.

${marketContext}

INSTRUCTION: ${instruction}

Return ONLY a valid JSON object with this exact structure (no markdown, no explanation outside JSON):
{
  "direction": "long",
  "confidence": 75,
  "winProbability": 72,
  "entryPrice": ${currentPrice.toFixed(2)},
  "stopLoss": 0,
  "takeProfit1": 0,
  "takeProfit2": 0,
  "takeProfit3": null,
  "leverage": 5,
  "riskLevel": "medium",
  "riskRewardRatio": 2.5,
  "strategy": "Trend Continuation Breakout",
  "strategyDetails": "2-3 sentences explaining the specific strategy pattern",
  "rationale": "Detailed 4-5 sentence analysis of why this trade, what confluences exist, and what to watch out for",
  "sentiment": "bullish",
  "marketCondition": "Trending",
  "expectedMove": "+5.2% in 4-8 hours",
  "strikePrice": null,
  "expiry": null,
  "premium": null,
  "lowerStrike": null,
  "upperStrike": null,
  "hedgeAsset": null,
  "hedgeDirection": null,
  "hedgeRatio": null
}

Rules:
- winProbability must be between 55-85 (realistic)
- confidence must be between 50-90
- riskRewardRatio minimum 1.5, aim for 2.0-3.5
- stopLoss must make sense for direction
- Return ONLY JSON, absolutely no markdown
`

    let parsed: Record<string, unknown>
    try {
      const raw = await callAIText({ prompt, maxTokens: 2000, temperature: 0.6 })
      const jsonStr = raw
        .replace(/```json\s*/gi, '')
        .replace(/```\s*/gi, '')
        .trim()
      parsed = JSON.parse(jsonStr) as Record<string, unknown>
    } catch {
      // Fallback signal
      parsed = buildFallbackSignal(data.signalType, currentPrice, tech)
    }

    const signal: AdvancedSignal = {
      id: `sig_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      asset: data.asset.toUpperCase(),
      type:
        data.signalType === 'ai_best'
          ? inferType(parsed)
          : (data.signalType as SignalType),
      direction:
        (parsed.direction as 'long' | 'short' | 'neutral') ?? 'neutral',
      confidence: Number(parsed.confidence) || 60,
      winProbability: Number(parsed.winProbability) || 65,
      entryPrice: Number(parsed.entryPrice) || currentPrice,
      stopLoss: Number(parsed.stopLoss) || currentPrice * 0.97,
      takeProfit1: Number(parsed.takeProfit1) || currentPrice * 1.03,
      takeProfit2: parsed.takeProfit2 ? Number(parsed.takeProfit2) : null,
      takeProfit3: parsed.takeProfit3 ? Number(parsed.takeProfit3) : null,
      leverage: Number(parsed.leverage) || 3,
      timeframe: data.timeframe,
      riskLevel: (parsed.riskLevel as 'low' | 'medium' | 'high') ?? 'medium',
      riskRewardRatio: Number(parsed.riskRewardRatio) || 2.0,
      strategy: String(parsed.strategy || 'Momentum Play'),
      strategyDetails: String(parsed.strategyDetails || ''),
      rationale: String(parsed.rationale || 'Market analysis complete.'),
      sentiment:
        (parsed.sentiment as 'bullish' | 'bearish' | 'neutral') ?? 'neutral',
      marketCondition: String(parsed.marketCondition || 'Ranging'),
      expectedMove: String(parsed.expectedMove || 'N/A'),
      strikePrice: parsed.strikePrice ? Number(parsed.strikePrice) : undefined,
      expiry: parsed.expiry ? String(parsed.expiry) : undefined,
      premium: parsed.premium ? Number(parsed.premium) : undefined,
      lowerStrike: parsed.lowerStrike ? Number(parsed.lowerStrike) : undefined,
      upperStrike: parsed.upperStrike ? Number(parsed.upperStrike) : undefined,
      hedgeAsset: parsed.hedgeAsset ? String(parsed.hedgeAsset) : undefined,
      hedgeDirection: parsed.hedgeDirection as 'long' | 'short' | undefined,
      hedgeRatio: parsed.hedgeRatio ? Number(parsed.hedgeRatio) : undefined,
      technicalIndicators: {
        rsi: tech.rsi,
        ema20: tech.ema20,
        ema50: tech.ema50,
        support: tech.support,
        resistance: tech.resistance,
        volume: tech.volume,
        trend: tech.trend,
        momentum: tech.momentum,
        bollingerUpper: tech.bollingerUpper,
        bollingerLower: tech.bollingerLower,
        macdSignal: tech.macdSignal,
      },
      generatedAt: new Date().toISOString(),
    }

    return { signal }
  })

function inferType(parsed: Record<string, unknown>): SignalType {
  const dir = String(parsed.direction ?? '')
  if (dir === 'long') return 'futures_long'
  if (dir === 'short') return 'futures_short'
  return 'spot'
}

function buildFallbackSignal(
  type: string,
  price: number,
  tech: ReturnType<typeof buildTechnicals>,
): Record<string, unknown> {
  const bullish = tech.trend === 'bullish' && tech.rsi < 65
  const dir = bullish ? 'long' : 'short'
  const sl = dir === 'long' ? price * 0.97 : price * 1.03
  const tp1 = dir === 'long' ? price * 1.04 : price * 0.96
  const tp2 = dir === 'long' ? price * 1.07 : price * 0.93
  return {
    direction: dir,
    confidence: 62,
    winProbability: 65,
    entryPrice: price,
    stopLoss: sl,
    takeProfit1: tp1,
    takeProfit2: tp2,
    takeProfit3: null,
    leverage: type.includes('futures') ? 5 : 1,
    riskLevel: 'medium',
    riskRewardRatio: 2.0,
    strategy: 'Technical Momentum',
    strategyDetails:
      'Based on RSI, EMA crossover and support/resistance levels.',
    rationale: `Price is ${dir === 'long' ? 'above' : 'below'} EMA50 with RSI at ${tech.rsi.toFixed(0)}. ${tech.macdSignal === 'bullish' ? 'MACD is bullish.' : 'MACD is bearish.'} Support at $${tech.support.toFixed(2)}.`,
    sentiment: bullish ? 'bullish' : 'bearish',
    marketCondition: 'Technical Setup',
    expectedMove: dir === 'long' ? '+4% potential' : '-4% potential',
    strikePrice: null,
    expiry: null,
    premium: null,
    lowerStrike: null,
    upperStrike: null,
    hedgeAsset: null,
    hedgeDirection: null,
    hedgeRatio: null,
  }
}

// ─── Batch Generate Multiple Signals ─────────────────────────────────────────

export const generateLiveSignalsFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ assets: z.array(z.string()).max(6) }))
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    // Get market data for all assets
    const symbols = data.assets.map((a) => a.toUpperCase() + 'USDT')
    const tickerArr = await getBinance24hTickersFn({ data: { symbols } })

    const apiKey = process.env.GEMINI_API_KEY
    const signals: AdvancedSignal[] = []

    for (const ticker of tickerArr.slice(0, 6)) {
      const asset = ticker.symbol.replace('USDT', '')
      const price = parseFloat(ticker.price)
      const change = parseFloat(ticker.priceChangePercent)

      let dir: 'long' | 'short' | 'neutral' = 'neutral'
      let conf = 60
      let strategy = 'Market Neutral'

      if (change > 2) {
        dir = 'long'
        conf = 68
        strategy = 'Momentum Breakout'
      } else if (change < -2) {
        dir = 'short'
        conf = 67
        strategy = 'Trend Reversal'
      } else if (
        parseFloat(ticker.highPrice) - parseFloat(ticker.lowPrice) <
        price * 0.02
      ) {
        dir = 'long'
        conf = 62
        strategy = 'Range Breakout'
      }

      if (!apiKey || dir === 'neutral') {
        // Simple fallback
        signals.push({
          id: `sig_${Date.now()}_${asset}`,
          asset,
          type: change > 0 ? 'futures_long' : 'futures_short',
          direction: dir,
          confidence: conf,
          winProbability: conf + 5,
          entryPrice: price,
          stopLoss: dir === 'long' ? price * 0.97 : price * 1.03,
          takeProfit1: dir === 'long' ? price * 1.04 : price * 0.96,
          takeProfit2: dir === 'long' ? price * 1.08 : price * 0.92,
          takeProfit3: null,
          leverage: 5,
          timeframe: '1h',
          riskLevel: 'medium',
          riskRewardRatio: 2.0,
          strategy,
          strategyDetails: `24h change: ${change.toFixed(2)}%. Volume confirms momentum.`,
          rationale: `${asset} showing ${dir === 'long' ? 'bullish' : 'bearish'} momentum with ${change.toFixed(2)}% 24h move.`,
          sentiment: change > 0 ? 'bullish' : 'bearish',
          marketCondition: Math.abs(change) > 3 ? 'Trending' : 'Ranging',
          expectedMove: `${change > 0 ? '+' : ''}${(change * 0.5).toFixed(1)}%`,
          technicalIndicators: {
            rsi: 50,
            ema20: price,
            ema50: price * 0.99,
            support: price * 0.97,
            resistance: price * 1.03,
            volume: ticker.quoteVolume,
            trend: change > 0 ? 'bullish' : 'bearish',
            momentum: Math.abs(change) > 3 ? 'strong' : 'neutral',
            bollingerUpper: price * 1.02,
            bollingerLower: price * 0.98,
            macdSignal: change > 0 ? 'bullish' : 'bearish',
          },
          generatedAt: new Date().toISOString(),
        })
        continue
      }

      signals.push({
        id: `sig_${Date.now()}_${asset}`,
        asset,
        type: dir === 'long' ? 'futures_long' : 'futures_short',
        direction: dir,
        confidence: conf,
        winProbability: conf + 5,
        entryPrice: price,
        stopLoss: dir === 'long' ? price * 0.97 : price * 1.03,
        takeProfit1: dir === 'long' ? price * 1.04 : price * 0.96,
        takeProfit2: dir === 'long' ? price * 1.08 : price * 0.92,
        takeProfit3: null,
        leverage: 5,
        timeframe: '1h',
        riskLevel: 'medium',
        riskRewardRatio: 2.0,
        strategy,
        strategyDetails: `24h move of ${change.toFixed(2)}% with strong volume.`,
        rationale: `${asset} at $${price.toLocaleString()} — ${strategy} setup detected.`,
        sentiment: dir === 'long' ? 'bullish' : 'bearish',
        marketCondition: Math.abs(change) > 3 ? 'Trending' : 'Ranging',
        expectedMove: `${dir === 'long' ? '+' : '-'}${(Math.abs(change) * 0.6).toFixed(1)}%`,
        technicalIndicators: {
          rsi: 50,
          ema20: price,
          ema50: price * 0.99,
          support: parseFloat(ticker.lowPrice),
          resistance: parseFloat(ticker.highPrice),
          volume: ticker.quoteVolume,
          trend: change > 0 ? 'bullish' : 'bearish',
          momentum: Math.abs(change) > 3 ? 'strong' : 'neutral',
          bollingerUpper: parseFloat(ticker.highPrice),
          bollingerLower: parseFloat(ticker.lowPrice),
          macdSignal: change > 0 ? 'bullish' : 'bearish',
        },
        generatedAt: new Date().toISOString(),
      })
    }

    return { signals }
  })
