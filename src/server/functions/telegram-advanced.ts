import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import type { UniversalSignal } from './universal-signals'

const TELEGRAM_API_BASE = 'https://api.telegram.org/bot'

async function sendTelegram(chatId: string, message: string): Promise<void> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN
  if (!botToken) throw new Error('TELEGRAM_BOT_TOKEN not configured')

  const res = await fetch(`${TELEGRAM_API_BASE}${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: message,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
  })
  const data = (await res.json()) as { ok: boolean; description?: string }
  if (!data.ok) throw new Error(data.description ?? 'Telegram error')
}

function categoryEmoji(category: string): string {
  switch (category) {
    case 'crypto':
      return '🪙'
    case 'forex':
      return '💱'
    case 'commodity':
      return '🏅'
    case 'index':
      return '📊'
    default:
      return '📈'
  }
}

function strategyLabel(strategy: string): string {
  const map: Record<string, string> = {
    futures_long: '⬆️ FUTURES LONG',
    futures_short: '⬇️ FUTURES SHORT',
    options_call: '📞 OPTIONS CALL',
    options_put: '🤙 OPTIONS PUT',
    bull_spread: '🐂 BULL SPREAD',
    bear_spread: '🐻 BEAR SPREAD',
    hedge: '🛡️ HEDGE',
    spot_buy: '✅ SPOT BUY',
    spot_sell: '❌ SPOT SELL',
    ai_best: '🤖 AI BEST',
  }
  return map[strategy] ?? '📈 SIGNAL'
}

function riskEmoji(risk: string): string {
  return risk === 'low' ? '🟢' : risk === 'medium' ? '🟡' : '🔴'
}

function formatSignalMessage(signal: UniversalSignal): string {
  const catEmoji = categoryEmoji(signal.assetCategory)
  const stratLabel = strategyLabel(signal.strategy)
  const riskE = riskEmoji(signal.riskLevel)
  const dirEmoji =
    signal.direction === 'long'
      ? '🟢 LONG'
      : signal.direction === 'short'
        ? '🔴 SHORT'
        : '⚪ NEUTRAL'

  const priceFormat = (n: number) => {
    if (signal.assetCategory === 'forex') return n.toFixed(4)
    if (n >= 1000)
      return `$${n.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
    if (n >= 1) return `$${n.toFixed(4)}`
    return `$${n.toFixed(6)}`
  }

  let msg = `
<b>${catEmoji} ${stratLabel}</b>
<b>${signal.assetName}</b> · ${signal.displaySymbol}
━━━━━━━━━━━━━━━━━━━━

📍 <b>Direction:</b> ${dirEmoji}
🎯 <b>Strategy:</b> ${signal.strategyName}
💯 <b>Confidence:</b> ${signal.confidence}% · Win Rate: ~${signal.winProbability}%

💵 <b>Entry:</b> ${priceFormat(signal.entryPrice)}
🛑 <b>Stop Loss:</b> ${priceFormat(signal.stopLoss)}
🎯 <b>TP1:</b> ${priceFormat(signal.takeProfit1)}`

  if (signal.takeProfit2)
    msg += `\n🎯 <b>TP2:</b> ${priceFormat(signal.takeProfit2)}`
  if (signal.takeProfit3)
    msg += `\n🎯 <b>TP3:</b> ${priceFormat(signal.takeProfit3)}`

  msg += `\n\n📊 <b>R:R Ratio:</b> 1:${signal.riskRewardRatio.toFixed(1)}`

  if (signal.leverage > 1) {
    msg += `\n⚡ <b>Leverage:</b> ${signal.leverage}x`
  }

  msg += `
${riskE} <b>Risk:</b> ${signal.riskLevel.toUpperCase()}
⏱️ <b>Timeframe:</b> ${signal.timeframe}
📈 <b>Market:</b> ${signal.marketCondition}
📐 <b>Expected Move:</b> ${signal.expectedMove}`

  // Options-specific
  if (signal.strikePrice) {
    msg += `\n\n🎰 <b>Strike Price:</b> ${priceFormat(signal.strikePrice)}`
    if (signal.expiry) msg += `\n📅 <b>Expiry:</b> ${signal.expiry} days`
    if (signal.premium) msg += `\n💰 <b>Premium:</b> ~${signal.premium}%`
  }

  // Spread-specific
  if (signal.lowerStrike && signal.upperStrike) {
    msg += `\n\n🔻 <b>Lower Strike:</b> ${priceFormat(signal.lowerStrike)}`
    msg += `\n🔺 <b>Upper Strike:</b> ${priceFormat(signal.upperStrike)}`
  }

  // Hedge-specific
  if (signal.hedgeAsset) {
    msg += `\n\n🛡️ <b>Hedge Asset:</b> ${signal.hedgeAsset}`
    if (signal.hedgeRatio)
      msg += `\n📊 <b>Hedge Ratio:</b> ${(signal.hedgeRatio * 100).toFixed(0)}%`
  }

  // Technical summary
  msg += `

📉 <b>Technicals:</b>
   RSI: ${signal.technicalIndicators.rsi.toFixed(1)} · MACD: ${signal.technicalIndicators.macdSignal.toUpperCase()}
   Trend: ${signal.technicalIndicators.trend.toUpperCase()} · Momentum: ${signal.technicalIndicators.momentum.toUpperCase()}`

  // Rationale (truncated)
  const rationale =
    signal.rationale.length > 400
      ? signal.rationale.substring(0, 397) + '...'
      : signal.rationale
  msg += `\n\n📝 <b>Analysis:</b>\n<i>${rationale}</i>`

  msg += `

━━━━━━━━━━━━━━━━━━━━
⚠️ <i>Not financial advice. Always use proper risk management.</i>
🌐 <b>Zenith Cryptos</b> · AI-Powered Trading Signals`

  return msg
}

export const sendAdvancedSignalToTelegramFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      signal: z.object({
        id: z.string(),
        asset: z.string(),
        assetName: z.string(),
        assetCategory: z.string(),
        displaySymbol: z.string(),
        strategy: z.string(),
        direction: z.enum(['long', 'short', 'neutral']),
        confidence: z.number(),
        winProbability: z.number(),
        entryPrice: z.number(),
        stopLoss: z.number(),
        takeProfit1: z.number(),
        takeProfit2: z.number().nullable().optional(),
        takeProfit3: z.number().nullable().optional(),
        leverage: z.number(),
        timeframe: z.string(),
        riskLevel: z.string(),
        riskRewardRatio: z.number(),
        strategyName: z.string(),
        strategyDetails: z.string(),
        rationale: z.string(),
        sentiment: z.string(),
        marketCondition: z.string(),
        expectedMove: z.string(),
        technicalIndicators: z.object({
          rsi: z.number(),
          ema20: z.number(),
          ema50: z.number(),
          support: z.number(),
          resistance: z.number(),
          trend: z.string(),
          momentum: z.string(),
          macdSignal: z.string(),
          bollingerUpper: z.number(),
          bollingerLower: z.number(),
          atr: z.number(),
        }),
        strikePrice: z.number().optional(),
        expiry: z.string().optional(),
        premium: z.number().optional(),
        lowerStrike: z.number().optional(),
        upperStrike: z.number().optional(),
        hedgeAsset: z.string().optional(),
        hedgeRatio: z.number().optional(),
        generatedAt: z.string(),
      }),
      chatId: z.string().optional(),
    }),
  )
  .handler(async ({ data }) => {
    const chatId = data.chatId ?? process.env.TELEGRAM_CHAT_ID
    if (!chatId) throw new Error('No TELEGRAM_CHAT_ID configured')

    const message = formatSignalMessage(data.signal as UniversalSignal)
    await sendTelegram(chatId, message)

    return { success: true }
  })
