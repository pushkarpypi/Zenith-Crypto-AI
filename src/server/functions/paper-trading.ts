import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { authMiddleware } from './auth'
import { getBinance24hTickersFn } from './binance'

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

export interface MockPosition {
  id: string
  asset: string
  symbol: string
  direction: 'long' | 'short'
  entryPrice: number
  quantity: number
  leverage: number
  margin: number
  stopLoss: number | null
  takeProfit: number | null
  openedAt: string
  status: 'open' | 'closed'
  closePrice?: number
  closedAt?: string
  pnl?: number
  pnlPercent?: number
  closeReason?: 'manual' | 'stop_loss' | 'take_profit'
}

export interface MockWallet {
  balance: number
  totalDeposited: number
  openPositions: MockPosition[]
  closedPositions: MockPosition[]
  totalPnL: number
  winRate: number
  tradesCount: number
}

// ─────────────────────────────────────────────
// In-memory store (per-user, server-side)
// ─────────────────────────────────────────────

const INITIAL_BALANCE = 10000

const wallets = new Map<
  string,
  {
    balance: number
    openPositions: MockPosition[]
    closedPositions: MockPosition[]
  }
>()

function getOrCreateWallet(userId: string) {
  if (!wallets.has(userId)) {
    wallets.set(userId, {
      balance: INITIAL_BALANCE,
      openPositions: [],
      closedPositions: [],
    })
  }
  return wallets.get(userId)!
}

function serializeWallet(
  userId: string,
  currentPrices: Record<string, number>,
): MockWallet {
  const w = getOrCreateWallet(userId)

  const updatedOpen: MockPosition[] = w.openPositions.map((pos) => {
    const currentPrice = currentPrices[pos.symbol] ?? pos.entryPrice
    const pnl = calcPnL(pos, currentPrice)
    return {
      ...pos,
      pnl: Math.round(pnl * 100) / 100,
      pnlPercent: Math.round((pnl / pos.margin) * 100 * 100) / 100,
    }
  })

  const allClosed = w.closedPositions
  const wins = allClosed.filter((p) => (p.pnl ?? 0) > 0).length
  const winRate =
    allClosed.length > 0 ? Math.round((wins / allClosed.length) * 1000) / 10 : 0

  const totalPnL = allClosed.reduce((s, p) => s + (p.pnl ?? 0), 0)

  // Unrealised P&L from open positions
  const unrealised = updatedOpen.reduce((s, p) => s + (p.pnl ?? 0), 0)

  return {
    balance: Math.round(w.balance * 100) / 100,
    totalDeposited: INITIAL_BALANCE,
    openPositions: updatedOpen,
    closedPositions: allClosed.slice().reverse().slice(0, 50),
    totalPnL: Math.round((totalPnL + unrealised) * 100) / 100,
    winRate,
    tradesCount: allClosed.length,
  }
}

function calcPnL(pos: MockPosition, currentPrice: number): number {
  const diff =
    pos.direction === 'long'
      ? currentPrice - pos.entryPrice
      : pos.entryPrice - currentPrice
  return (diff / pos.entryPrice) * pos.margin * pos.leverage
}

// ─────────────────────────────────────────────
// Get Wallet
// ─────────────────────────────────────────────

export const getWalletFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const w = getOrCreateWallet(currentUser.$id)

    // Fetch live prices for open positions
    const symbols = [...new Set(w.openPositions.map((p) => p.symbol))]
    const currentPrices: Record<string, number> = {}

    if (symbols.length > 0) {
      try {
        const tickers = await getBinance24hTickersFn({
          data: { symbols },
        })
        for (const t of tickers) {
          currentPrices[t.symbol] = parseFloat(t.price)
        }
      } catch {
        // fallback: use entry prices
        for (const p of w.openPositions) {
          currentPrices[p.symbol] = p.entryPrice
        }
      }
    }

    return { wallet: serializeWallet(currentUser.$id, currentPrices) }
  },
)

// ─────────────────────────────────────────────
// Open Position
// ─────────────────────────────────────────────

export const openPositionFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      asset: z.string().min(1).max(20),
      symbol: z.string().min(1).max(20),
      direction: z.enum(['long', 'short']),
      entryPrice: z.number().positive(),
      marginUsdt: z.number().positive().max(50000),
      leverage: z.number().int().min(1).max(100),
      stopLoss: z.number().positive().nullable().optional(),
      takeProfit: z.number().positive().nullable().optional(),
    }),
  )
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const w = getOrCreateWallet(currentUser.$id)

    if (data.marginUsdt > w.balance) {
      throw new Error(
        `Insufficient balance. Available: $${w.balance.toFixed(2)}`,
      )
    }

    if (w.openPositions.length >= 10) {
      throw new Error('Maximum 10 open positions allowed.')
    }

    const position: MockPosition = {
      id: `pos_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      asset: data.asset.toUpperCase(),
      symbol: data.symbol.toUpperCase(),
      direction: data.direction,
      entryPrice: data.entryPrice,
      quantity: (data.marginUsdt * data.leverage) / data.entryPrice,
      leverage: data.leverage,
      margin: data.marginUsdt,
      stopLoss: data.stopLoss ?? null,
      takeProfit: data.takeProfit ?? null,
      openedAt: new Date().toISOString(),
      status: 'open',
    }

    w.balance -= data.marginUsdt
    w.openPositions.push(position)

    return { position, newBalance: Math.round(w.balance * 100) / 100 }
  })

// ─────────────────────────────────────────────
// Close Position
// ─────────────────────────────────────────────

export const closePositionFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      positionId: z.string(),
      closePrice: z.number().positive(),
      reason: z.enum(['manual', 'stop_loss', 'take_profit']).optional(),
    }),
  )
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const w = getOrCreateWallet(currentUser.$id)

    const idx = w.openPositions.findIndex((p) => p.id === data.positionId)
    if (idx === -1) throw new Error('Position not found')

    const pos = w.openPositions[idx]
    const pnl = calcPnL(pos, data.closePrice)
    const pnlPercent = (pnl / pos.margin) * 100

    const closed: MockPosition = {
      ...pos,
      status: 'closed',
      closePrice: data.closePrice,
      closedAt: new Date().toISOString(),
      pnl: Math.round(pnl * 100) / 100,
      pnlPercent: Math.round(pnlPercent * 100) / 100,
      closeReason: data.reason ?? 'manual',
    }

    w.openPositions.splice(idx, 1)
    w.closedPositions.push(closed)

    // Return margin + PnL to balance
    w.balance += pos.margin + pnl
    if (w.balance < 0) w.balance = 0

    return {
      closedPosition: closed,
      newBalance: Math.round(w.balance * 100) / 100,
      pnl: Math.round(pnl * 100) / 100,
    }
  })

// ─────────────────────────────────────────────
// Reset Wallet
// ─────────────────────────────────────────────

export const resetWalletFn = createServerFn({ method: 'POST' }).handler(
  async () => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    wallets.set(currentUser.$id, {
      balance: INITIAL_BALANCE,
      openPositions: [],
      closedPositions: [],
    })

    return { success: true, balance: INITIAL_BALANCE }
  },
)

// ─────────────────────────────────────────────
// AI Trade Analysis (Grok)
// ─────────────────────────────────────────────

export const analyzeTradeHistoryFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      trades: z.array(
        z.object({
          asset: z.string(),
          direction: z.string(),
          entryPrice: z.number(),
          closePrice: z.number().optional(),
          pnl: z.number().optional(),
          pnlPercent: z.number().optional(),
          leverage: z.number(),
          closeReason: z.string().optional(),
          openedAt: z.string(),
          closedAt: z.string().optional(),
        }),
      ),
      walletStats: z.object({
        balance: z.number(),
        totalPnL: z.number(),
        winRate: z.number(),
        tradesCount: z.number(),
      }),
    }),
  )
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const grokKey = process.env.GROK_API_KEY
    if (!grokKey) {
      return {
        analysis: generateFallbackAnalysis(data.trades, data.walletStats),
        powered_by: 'fallback',
      }
    }

    const tradesSummary = data.trades
      .slice(0, 20)
      .map(
        (t, i) =>
          `Trade ${i + 1}: ${t.asset} ${t.direction.toUpperCase()} | Entry: $${t.entryPrice} | Close: $${t.closePrice ?? 'open'} | P&L: ${t.pnl !== undefined ? `$${t.pnl.toFixed(2)} (${t.pnlPercent?.toFixed(1)}%)` : 'open'} | Leverage: ${t.leverage}x | Reason: ${t.closeReason ?? 'open'}`,
      )
      .join('\n')

    const prompt = `You are a professional trading coach. Analyze this paper trading history and provide actionable feedback.

Wallet Stats:
- Balance: $${data.walletStats.balance.toFixed(2)} (started with $10,000)
- Total P&L: $${data.walletStats.totalPnL.toFixed(2)}
- Win Rate: ${data.walletStats.winRate}%
- Total Trades: ${data.walletStats.tradesCount}

Trade History:
${tradesSummary}

Provide a comprehensive analysis in JSON format:
{
  "overallScore": 72,
  "performanceSummary": "2-3 sentence summary",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "weaknesses": ["weakness 1", "weakness 2", "weakness 3"],
  "whatWentWrong": ["specific mistake 1", "specific mistake 2"],
  "improvements": ["actionable tip 1", "actionable tip 2", "actionable tip 3"],
  "riskAssessment": "conservative | moderate | aggressive | reckless",
  "patternFound": "any repeating pattern noticed",
  "nextSteps": ["next step 1", "next step 2"]
}

Return ONLY valid JSON, no markdown.`

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 25000)

      const response = await fetch('https://api.x.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${grokKey}`,
        },
        body: JSON.stringify({
          model: 'grok-3-mini',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.5,
          max_tokens: 1200,
        }),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        return {
          analysis: generateFallbackAnalysis(data.trades, data.walletStats),
          powered_by: 'fallback',
        }
      }

      const grokData = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>
      }
      const text = grokData.choices?.[0]?.message?.content ?? ''
      const jsonStr = text
        .replace(/```json\s*/gi, '')
        .replace(/```\s*/gi, '')
        .trim()

      const parsed = JSON.parse(jsonStr) as TradeAnalysis
      return { analysis: parsed, powered_by: 'grok' }
    } catch {
      return {
        analysis: generateFallbackAnalysis(data.trades, data.walletStats),
        powered_by: 'fallback',
      }
    }
  })

export interface TradeAnalysis {
  overallScore: number
  performanceSummary: string
  strengths: string[]
  weaknesses: string[]
  whatWentWrong: string[]
  improvements: string[]
  riskAssessment: string
  patternFound: string
  nextSteps: string[]
}

function generateFallbackAnalysis(
  trades: { pnl?: number; leverage: number; closeReason?: string }[],
  stats: {
    balance: number
    totalPnL: number
    winRate: number
    tradesCount: number
  },
): TradeAnalysis {
  const avgLeverage =
    trades.length > 0
      ? trades.reduce((s, t) => s + t.leverage, 0) / trades.length
      : 1
  const stopLossHits = trades.filter(
    (t) => t.closeReason === 'stop_loss',
  ).length
  const score = Math.min(
    100,
    Math.max(10, Math.round(stats.winRate + (stats.totalPnL > 0 ? 20 : -10))),
  )

  return {
    overallScore: score,
    performanceSummary: `You have completed ${stats.tradesCount} paper trades with a ${stats.winRate}% win rate. Your current balance is $${stats.balance.toFixed(2)} (${stats.totalPnL >= 0 ? '+' : ''}$${stats.totalPnL.toFixed(2)} P&L).`,
    strengths:
      stats.winRate > 50
        ? ['Win rate above 50%', 'Consistent trading activity']
        : ['Active practice', 'Building market awareness'],
    weaknesses:
      avgLeverage > 10
        ? [
            'High leverage usage increases risk significantly',
            'Position sizing needs work',
          ]
        : ['Focus on improving entry timing', 'Work on trade management'],
    whatWentWrong:
      stopLossHits > 0
        ? [
            `${stopLossHits} trades hit stop loss — review entry criteria`,
            'Consider tighter risk management on volatile assets',
          ]
        : [
            'Insufficient trade history for pattern detection',
            'Make more trades to get accurate analysis',
          ],
    improvements: [
      'Always set stop losses before entering a trade',
      'Keep leverage below 10x until win rate exceeds 60%',
      'Journal each trade with a rationale before entering',
    ],
    riskAssessment:
      avgLeverage > 20
        ? 'aggressive'
        : avgLeverage > 10
          ? 'moderate'
          : 'conservative',
    patternFound: 'Need more trades to identify patterns reliably.',
    nextSteps: [
      'Complete at least 20 paper trades before going live',
      'Target a consistent 55%+ win rate over 30 trades',
    ],
  }
}
