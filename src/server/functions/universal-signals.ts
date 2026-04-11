import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { authMiddleware } from './auth'
import {
  getMarketPricesFn,
  getCryptoKlinesFn,
  getAssetById,
  type AssetCategory,
} from './market-data'
import { sql } from '../lib/db'
import { sendAdvancedSignalToTelegramFn } from './telegram-advanced'
import { randomUUID } from 'crypto'
import { callAIText } from '../lib/ai-client'

// ─── Types ────────────────────────────────────────────────────────────────────

export type SignalStrategy =
  | 'futures_long'
  | 'futures_short'
  | 'options_call'
  | 'options_put'
  | 'bull_spread'
  | 'bear_spread'
  | 'hedge'
  | 'spot_buy'
  | 'spot_sell'
  | 'ai_best'

export interface UniversalSignal {
  id: string
  asset: string
  assetName: string
  assetCategory: AssetCategory
  displaySymbol: string
  strategy: SignalStrategy
  direction: 'long' | 'short' | 'neutral'
  confidence: number
  winProbability: number
  entryPrice: number
  stopLoss: number
  takeProfit1: number
  takeProfit2: number | null
  takeProfit3: number | null
  leverage: number
  timeframe: string
  riskLevel: 'low' | 'medium' | 'high'
  riskRewardRatio: number
  rationale: string
  strategyName: string
  strategyDetails: string
  sentiment: 'bullish' | 'bearish' | 'neutral'
  marketCondition: string
  expectedMove: string
  technicalIndicators: {
    rsi: number
    ema20: number
    ema50: number
    support: number
    resistance: number
    trend: string
    momentum: string
    macdSignal: string
    bollingerUpper: number
    bollingerLower: number
    atr: number
  }
  // Options fields
  strikePrice?: number
  expiry?: string
  premium?: number
  // Spreads
  lowerStrike?: number
  upperStrike?: number
  // Hedge
  hedgeAsset?: string
  hedgeRatio?: number
  generatedAt: string
  telegramSent?: boolean
  savedToDb?: boolean
  dbId?: string
}

// ─── Technical helpers ────────────────────────────────────────────────────────

function calcRSI(prices: number[], period = 14): number {
  if (prices.length < period + 1) return 50
  let gains = 0
  let losses = 0
  for (let i = prices.length - period; i < prices.length; i++) {
    const d = prices[i] - prices[i - 1]
    if (d > 0) gains += d
    else losses -= d
  }
  const ag = gains / period
  const al = losses / period
  if (al === 0) return 100
  return 100 - 100 / (1 + ag / al)
}

function calcEMA(prices: number[], period: number): number {
  if (prices.length < period) return prices[prices.length - 1]
  const k = 2 / (period + 1)
  let ema = prices.slice(0, period).reduce((a, b) => a + b, 0) / period
  for (let i = period; i < prices.length; i++)
    ema = prices[i] * k + ema * (1 - k)
  return ema
}

function calcBollinger(
  prices: number[],
  period = 20,
): { upper: number; lower: number } {
  if (prices.length < period) {
    const last = prices[prices.length - 1]
    return { upper: last * 1.02, lower: last * 0.98 }
  }
  const slice = prices.slice(-period)
  const mid = slice.reduce((a, b) => a + b, 0) / period
  const variance = slice.reduce((a, b) => a + Math.pow(b - mid, 2), 0) / period
  const std = Math.sqrt(variance)
  return { upper: mid + 2 * std, lower: mid - 2 * std }
}

function calcATR(
  highs: number[],
  lows: number[],
  closes: number[],
  period = 14,
): number {
  if (highs.length < 2) return closes[closes.length - 1] * 0.015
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

interface Technicals {
  rsi: number
  ema20: number
  ema50: number
  ema12: number
  ema26: number
  support: number
  resistance: number
  trend: string
  momentum: string
  macdSignal: string
  bollingerUpper: number
  bollingerLower: number
  atr: number
  currentPrice: number
  closes: number[]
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
): Technicals {
  const closes = klines.map((k) => parseFloat(k.close))
  const highs = klines.map((k) => parseFloat(k.high))
  const lows = klines.map((k) => parseFloat(k.low))

  const rsi = calcRSI(closes)
  const ema20 = calcEMA(closes, 20)
  const ema50 = calcEMA(closes, 50)
  const ema12 = calcEMA(closes, 12)
  const ema26 = calcEMA(closes, 26)
  const bb = calcBollinger(closes)
  const atr = calcATR(highs, lows, closes)
  const resistance = Math.max(...highs.slice(-20))
  const support = Math.min(...lows.slice(-20))
  const trend = currentPrice > ema50 ? 'bullish' : 'bearish'
  const momentum = rsi > 60 ? 'strong' : rsi < 40 ? 'weak' : 'neutral'
  const macdSignal = ema12 > ema26 ? 'bullish' : 'bearish'

  return {
    rsi,
    ema20,
    ema50,
    ema12,
    ema26,
    support,
    resistance,
    trend,
    momentum,
    macdSignal,
    bollingerUpper: bb.upper,
    bollingerLower: bb.lower,
    atr,
    currentPrice,
    closes,
  }
}

// Build synthetic technicals for non-crypto assets (no kline data available)
function buildSyntheticTechnicals(
  price: number,
  change24h: number,
): Technicals {
  const bullish = change24h > 0
  const rsi = bullish ? 45 + Math.random() * 20 : 30 + Math.random() * 20
  const ema20 = price * (bullish ? 0.995 : 1.005)
  const ema50 = price * (bullish ? 0.99 : 1.01)
  const closes = Array.from(
    { length: 50 },
    (_, i) => price * (1 + ((i - 25) / 2500) * (change24h < 0 ? -1 : 1)),
  )
  return {
    rsi,
    ema20,
    ema50,
    ema12: ema20,
    ema26: ema50,
    support: price * 0.97,
    resistance: price * 1.03,
    trend: bullish ? 'bullish' : 'bearish',
    momentum: Math.abs(change24h) > 1 ? 'strong' : 'neutral',
    macdSignal: bullish ? 'bullish' : 'bearish',
    bollingerUpper: price * 1.015,
    bollingerLower: price * 0.985,
    atr: price * 0.012,
    currentPrice: price,
    closes,
  }
}


// ─── Build fallback signal when AI fails ─────────────────────────────────────

function buildFallback(
  asset: string,
  strategy: SignalStrategy,
  price: number,
  tech: Technicals,
  category: AssetCategory,
): Record<string, unknown> {
  const dir = tech.trend === 'bullish' ? 'long' : 'short'
  const sl = dir === 'long' ? price * 0.97 : price * 1.03
  const tp1 = dir === 'long' ? price * 1.04 : price * 0.96
  const tp2 = dir === 'long' ? price * 1.07 : price * 0.93
  const lev =
    category === 'crypto' && strategy.includes('futures')
      ? 5
      : category === 'forex'
        ? 10
        : 1

  return {
    direction: dir,
    confidence: 63,
    winProbability: 67,
    entryPrice: price,
    stopLoss: sl,
    takeProfit1: tp1,
    takeProfit2: tp2,
    takeProfit3: null,
    leverage: lev,
    riskLevel: 'medium',
    riskRewardRatio: 2.1,
    strategyName: 'Technical Momentum',
    strategyDetails: `RSI ${tech.rsi.toFixed(0)}, EMA trend ${tech.trend}, MACD ${tech.macdSignal}.`,
    rationale: `${asset} shows ${tech.trend} momentum. RSI at ${tech.rsi.toFixed(1)} with ${tech.macdSignal} MACD. Support: ${tech.support.toFixed(4)}, Resistance: ${tech.resistance.toFixed(4)}.`,
    sentiment: tech.trend === 'bullish' ? 'bullish' : 'bearish',
    marketCondition: tech.momentum === 'strong' ? 'Trending' : 'Ranging',
    expectedMove: `${dir === 'long' ? '+' : '-'}${(Math.abs(tech.atr / price) * 100 * 3).toFixed(2)}%`,
    strikePrice: null,
    expiry: null,
    premium: null,
    lowerStrike: null,
    upperStrike: null,
    hedgeAsset: null,
    hedgeRatio: null,
  }
}

// ─── Strategy-specific instructions for Gemini ───────────────────────────────

function strategyInstruction(
  strategy: SignalStrategy,
  category: AssetCategory,
): string {
  const isForex = category === 'forex'
  const isCommodity = category === 'commodity'

  const map: Record<SignalStrategy, string> = {
    futures_long: `Generate a FUTURES / LEVERAGED LONG signal. ${isForex ? 'Forex leverage 10-100x is normal.' : isCommodity ? 'Commodity micro-futures, leverage 1-5x.' : 'Crypto futures 3-20x.'} Include entry, SL, TP1/TP2/TP3.`,
    futures_short: `Generate a FUTURES / LEVERAGED SHORT signal. Include entry, SL, TP1/TP2/TP3 for a bearish setup.`,
    options_call: `Generate an OPTIONS CALL strategy. Include strikePrice (near ATM), expiry (7-30 days), estimated premium (% of current price), explain expected move.`,
    options_put: `Generate an OPTIONS PUT strategy. Include strikePrice, expiry, premium estimate, delta -0.4 to -0.6. Profits when price falls.`,
    bull_spread: `Generate a BULL CALL SPREAD. Buy lower strike call, sell higher strike call same expiry. Include lowerStrike, upperStrike, max profit, breakeven.`,
    bear_spread: `Generate a BEAR PUT SPREAD. Buy higher strike put, sell lower strike put same expiry. Include lowerStrike, upperStrike, max profit, breakeven.`,
    hedge: `Generate a HEDGING strategy. For ${isForex ? 'a forex position' : isCommodity ? 'a commodity position' : 'a crypto position'}, suggest a correlated hedge. Include hedgeAsset, hedgeRatio, cost of hedge, effectiveness.`,
    spot_buy: `Generate a SPOT BUY signal. No leverage. Best for medium-term accumulation. Include entry zone, SL, TP1/TP2.`,
    spot_sell: `Generate a SPOT SELL / EXIT signal. Include entry (sell zone), SL (if re-entry), TP1/TP2.`,
    ai_best: `Analyze ALL strategy types and choose the BEST one for current conditions. Include chosen strategy type in the 'strategyName' field.`,
  }
  return map[strategy] ?? map.spot_buy
}

// ─── Map timeframe to Binance kline interval ──────────────────────────────────

type BinanceInterval = '5m' | '15m' | '30m' | '1h' | '4h' | '1d'

function mapInterval(timeframe: string): BinanceInterval {
  const mapping: Record<string, BinanceInterval> = {
    '5m': '5m',
    '15m': '15m',
    '30m': '30m',
    '1h': '1h',
    '4h': '4h',
    '1d': '1d',
  }
  return mapping[timeframe] ?? '1h'
}

// ─── Main signal generator ────────────────────────────────────────────────────

export const generateUniversalSignalFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      assetId: z.string(),
      strategy: z.enum([
        'futures_long',
        'futures_short',
        'options_call',
        'options_put',
        'bull_spread',
        'bear_spread',
        'hedge',
        'spot_buy',
        'spot_sell',
        'ai_best',
      ]),
      timeframe: z.enum(['5m', '15m', '30m', '1h', '4h', '1d']),
      publishToDb: z.boolean().optional(),
      sendToTelegram: z.boolean().optional(),
    }),
  )
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const asset = getAssetById(data.assetId)
    if (!asset) throw new Error(`Unknown asset: ${data.assetId}`)

    // Fetch live market price
    const { prices } = await getMarketPricesFn({
      data: { assetIds: [data.assetId] },
    })
    const marketPrice = prices[0]
    if (!marketPrice) throw new Error('Could not fetch market price')

    const currentPrice = marketPrice.price

    // Build technical indicators
    let tech: Technicals
    if (asset.category === 'crypto') {
      const { klines } = await getCryptoKlinesFn({
        data: {
          symbol: asset.symbol,
          interval: mapInterval(data.timeframe),
          limit: 100,
        },
      })
      tech = buildTechnicals(klines, currentPrice)
    } else {
      tech = buildSyntheticTechnicals(currentPrice, marketPrice.change24h)
    }

    const instruction = strategyInstruction(data.strategy, asset.category)

    const prompt = `You are an elite trading analyst with 20+ years of experience across crypto, forex, gold/silver, and commodities. You specialize in high-probability setups targeting 70-80% win rates.

══ MARKET DATA ══
Asset: ${asset.name} (${asset.displaySymbol})
Category: ${asset.category.toUpperCase()}
Strategy Requested: ${data.strategy}
Timeframe: ${data.timeframe}
Current Price: ${marketPrice.priceFormatted}
24h Change: ${marketPrice.change24h.toFixed(2)}%
24h High: ${formatPriceRaw(marketPrice.high24h, asset.category)}
24h Low: ${formatPriceRaw(marketPrice.low24h, asset.category)}

══ TECHNICAL INDICATORS ══
RSI(14): ${tech.rsi.toFixed(2)} ${tech.rsi > 70 ? '[OVERBOUGHT]' : tech.rsi < 30 ? '[OVERSOLD]' : '[NEUTRAL]'}
EMA20: ${tech.ema20.toFixed(6)} | EMA50: ${tech.ema50.toFixed(6)}
Price vs EMA20: ${currentPrice > tech.ema20 ? 'ABOVE' : 'BELOW'} | vs EMA50: ${currentPrice > tech.ema50 ? 'ABOVE' : 'BELOW'}
Trend: ${tech.trend.toUpperCase()} | Momentum: ${tech.momentum.toUpperCase()}
MACD: ${tech.macdSignal.toUpperCase()}
Bollinger Upper: ${tech.bollingerUpper.toFixed(6)} | Lower: ${tech.bollingerLower.toFixed(6)}
Support: ${tech.support.toFixed(6)} | Resistance: ${tech.resistance.toFixed(6)}
ATR(14): ${tech.atr.toFixed(6)}

══ INSTRUCTION ══
${instruction}

Return ONLY a valid JSON object. No markdown. No explanation outside JSON.
{
  "direction": "long",
  "confidence": 75,
  "winProbability": 72,
  "entryPrice": ${currentPrice.toFixed(6)},
  "stopLoss": 0,
  "takeProfit1": 0,
  "takeProfit2": 0,
  "takeProfit3": null,
  "leverage": 5,
  "riskLevel": "medium",
  "riskRewardRatio": 2.5,
  "strategyName": "Trend Breakout",
  "strategyDetails": "2-3 sentence explanation of the pattern detected",
  "rationale": "Full 4-5 sentence professional analysis with confluences, catalysts, what to watch",
  "sentiment": "bullish",
  "marketCondition": "Trending",
  "expectedMove": "+3.5% in 4-8 hours",
  "strikePrice": null,
  "expiry": null,
  "premium": null,
  "lowerStrike": null,
  "upperStrike": null,
  "hedgeAsset": null,
  "hedgeRatio": null
}

Rules:
- winProbability: 55-85 realistic
- riskRewardRatio: minimum 1.5, target 2.0-3.5
- For forex: price levels use 4-6 decimal places
- For crypto: standard decimal places for that asset
- For gold/silver: 2 decimal places
- leverage: crypto futures 3-20x, forex 10-100x, commodities 1-5x, spot = 1
- Return ONLY JSON
`

    let parsed: Record<string, unknown>
    try {
      const raw = await callAIText({ prompt, maxTokens: 2200, temperature: 0.55 })
      const jsonStr = raw
        .replace(/```json\s*/gi, '')
        .replace(/```\s*/gi, '')
        .trim()
      parsed = JSON.parse(jsonStr) as Record<string, unknown>
    } catch {
      parsed = buildFallback(
        asset.name,
        data.strategy,
        currentPrice,
        tech,
        asset.category,
      )
    }

    const effectiveStrategy: SignalStrategy =
      data.strategy === 'ai_best'
        ? inferStrategy(parsed, asset.category)
        : data.strategy

    const signal: UniversalSignal = {
      id: `usig_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      asset: asset.id,
      assetName: asset.name,
      assetCategory: asset.category,
      displaySymbol: asset.displaySymbol,
      strategy: effectiveStrategy,
      direction:
        (parsed.direction as 'long' | 'short' | 'neutral') ?? 'neutral',
      confidence: clamp(Number(parsed.confidence) || 63, 30, 95),
      winProbability: clamp(Number(parsed.winProbability) || 67, 40, 90),
      entryPrice: Number(parsed.entryPrice) || currentPrice,
      stopLoss: Number(parsed.stopLoss) || currentPrice * 0.97,
      takeProfit1: Number(parsed.takeProfit1) || currentPrice * 1.04,
      takeProfit2: parsed.takeProfit2 ? Number(parsed.takeProfit2) : null,
      takeProfit3: parsed.takeProfit3 ? Number(parsed.takeProfit3) : null,
      leverage: Number(parsed.leverage) || 1,
      timeframe: data.timeframe,
      riskLevel: (parsed.riskLevel as 'low' | 'medium' | 'high') ?? 'medium',
      riskRewardRatio: Number(parsed.riskRewardRatio) || 2.0,
      strategyName: String(parsed.strategyName || 'Momentum Setup'),
      strategyDetails: String(parsed.strategyDetails || ''),
      rationale: String(parsed.rationale || 'Market analysis complete.'),
      sentiment:
        (parsed.sentiment as 'bullish' | 'bearish' | 'neutral') ?? 'neutral',
      marketCondition: String(parsed.marketCondition || 'Mixed'),
      expectedMove: String(parsed.expectedMove || 'N/A'),
      strikePrice: parsed.strikePrice ? Number(parsed.strikePrice) : undefined,
      expiry: parsed.expiry ? String(parsed.expiry) : undefined,
      premium: parsed.premium ? Number(parsed.premium) : undefined,
      lowerStrike: parsed.lowerStrike ? Number(parsed.lowerStrike) : undefined,
      upperStrike: parsed.upperStrike ? Number(parsed.upperStrike) : undefined,
      hedgeAsset: parsed.hedgeAsset ? String(parsed.hedgeAsset) : undefined,
      hedgeRatio: parsed.hedgeRatio ? Number(parsed.hedgeRatio) : undefined,
      technicalIndicators: {
        rsi: tech.rsi,
        ema20: tech.ema20,
        ema50: tech.ema50,
        support: tech.support,
        resistance: tech.resistance,
        trend: tech.trend,
        momentum: tech.momentum,
        macdSignal: tech.macdSignal,
        bollingerUpper: tech.bollingerUpper,
        bollingerLower: tech.bollingerLower,
        atr: tech.atr,
      },
      generatedAt: new Date().toISOString(),
    }

    // Optionally save to database
    if (data.publishToDb && signal.direction !== 'neutral') {
      try {
        const id = randomUUID()
        await sql`
          INSERT INTO signals (
            id, created_by, asset, asset_type, direction, entry_price, 
            stop_loss, take_profit1, take_profit2, take_profit3, leverage, 
            rationale, status, timeframe, risk_level, tags, target_price
          ) VALUES (
            ${id}, ${currentUser.$id}, ${signal.asset}, ${signal.assetCategory},
            ${signal.direction}, ${signal.entryPrice}, ${signal.stopLoss},
            ${signal.takeProfit1}, ${signal.takeProfit2 ?? null}, ${signal.takeProfit3 ?? null},
            ${signal.leverage}, ${'[' + signal.strategyName + '] ' + signal.rationale},
            'active', ${signal.timeframe}, ${signal.riskLevel}, 
            ${[signal.strategy, signal.assetCategory, 'ai-generated']}, ${signal.takeProfit1}
          )
        `

        signal.savedToDb = true
        signal.dbId = id
      } catch (e) {
        console.error('Failed to save signal to DB:', e)
      }
    }

    // Optionally send to Telegram
    if (data.sendToTelegram && signal.direction !== 'neutral') {
      try {
        await sendAdvancedSignalToTelegramFn({ data: { signal } })
        signal.telegramSent = true
      } catch (e) {
        console.error('Telegram send failed:', e)
      }
    }

    return { signal }
  })

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

function inferStrategy(
  parsed: Record<string, unknown>,
  category: AssetCategory,
): SignalStrategy {
  const dir = String(parsed.direction ?? '')
  if (category === 'crypto') {
    return dir === 'long'
      ? 'futures_long'
      : dir === 'short'
        ? 'futures_short'
        : 'spot_buy'
  }
  return dir === 'long' ? 'spot_buy' : 'spot_sell'
}

function formatPriceRaw(price: number, category: AssetCategory): string {
  if (category === 'forex') return price.toFixed(4)
  if (price >= 1000) return `$${price.toLocaleString()}`
  if (price >= 1) return `$${price.toFixed(2)}`
  return `$${price.toFixed(6)}`
}
