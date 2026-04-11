import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { authMiddleware } from './auth'
import type { Signals } from '../lib/db.types'

const TELEGRAM_API_BASE = 'https://api.telegram.org/bot'

interface TelegramResponse {
  ok: boolean
  result?: unknown
  description?: string
}

// Send message to Telegram
async function sendTelegramMessage(
  chatId: string,
  message: string,
  parseMode: 'HTML' | 'Markdown' = 'HTML',
): Promise<TelegramResponse> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN

  if (!botToken) {
    throw new Error('Telegram bot token not configured')
  }

  const response = await fetch(`${TELEGRAM_API_BASE}${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: message,
      parse_mode: parseMode,
      disable_web_page_preview: true,
    }),
  })

  const data: TelegramResponse = await response.json()

  if (!data.ok) {
    console.error('Telegram API error:', data.description)
    throw new Error(data.description || 'Failed to send Telegram message')
  }

  return data
}

// Format signal for Telegram
function formatSignalMessage(
  signal: Partial<Signals>,
  type: 'new' | 'update' | 'close',
): string {
  const directionEmoji = signal.direction === 'long' ? '🟢' : '🔴'
  const directionText = signal.direction?.toUpperCase() || 'UNKNOWN'

  if (type === 'new') {
    let message = `
<b>🚨 NEW SIGNAL ALERT</b>

${directionEmoji} <b>${signal.asset}</b> - ${directionText}
━━━━━━━━━━━━━━━━━━

📊 <b>Entry:</b> $${signal.entryPrice?.toLocaleString()}
🛡️ <b>Stop Loss:</b> $${signal.stopLoss?.toLocaleString() || 'N/A'}
`

    if (signal.takeProfit1) {
      message += `🎯 <b>TP1:</b> $${signal.takeProfit1.toLocaleString()}\n`
    }
    if (signal.takeProfit2) {
      message += `🎯 <b>TP2:</b> $${signal.takeProfit2.toLocaleString()}\n`
    }
    if (signal.takeProfit3) {
      message += `🎯 <b>TP3:</b> $${signal.takeProfit3.toLocaleString()}\n`
    }

    if (signal.leverage && signal.leverage > 1) {
      message += `\n⚡ <b>Leverage:</b> ${signal.leverage}x`
    }

    if (signal.riskLevel) {
      const riskEmoji =
        signal.riskLevel === 'low'
          ? '🟢'
          : signal.riskLevel === 'medium'
            ? '🟡'
            : '🔴'
      message += `\n${riskEmoji} <b>Risk:</b> ${signal.riskLevel.toUpperCase()}`
    }

    if (signal.timeframe) {
      message += `\n⏱️ <b>Timeframe:</b> ${signal.timeframe}`
    }

    if (signal.rationale) {
      message += `\n\n📝 <b>Analysis:</b>\n<i>${signal.rationale.substring(0, 500)}${signal.rationale.length > 500 ? '...' : ''}</i>`
    }

    message += `\n\n━━━━━━━━━━━━━━━━━━
⚠️ <i>Not financial advice. Trade responsibly.</i>
🌐 <b>Zenith Cryptos</b>`

    return message
  }

  if (type === 'close') {
    const resultEmoji =
      signal.result === 'win' ? '✅' : signal.result === 'loss' ? '❌' : '➖'
    const pnlText = signal.profitLossPercent
      ? `${signal.profitLossPercent >= 0 ? '+' : ''}${signal.profitLossPercent}%`
      : 'N/A'

    return `
<b>📊 SIGNAL CLOSED</b>

${directionEmoji} <b>${signal.asset}</b> - ${directionText}
━━━━━━━━━━━━━━━━━━

${resultEmoji} <b>Result:</b> ${signal.result?.toUpperCase() || 'UNKNOWN'}
💰 <b>P&L:</b> ${pnlText}

━━━━━━━━━━━━━━━━━━
🌐 <b>Zenith Cryptos</b>`
  }

  // Update type
  return `
<b>🔄 SIGNAL UPDATE</b>

${directionEmoji} <b>${signal.asset}</b> - ${directionText}
Status: ${signal.status?.toUpperCase()}

🌐 <b>Zenith Cryptos</b>`
}

// Send new signal alert
export const sendSignalAlertFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      signal: z.object({
        asset: z.string(),
        direction: z.enum(['long', 'short']),
        entryPrice: z.number(),
        stopLoss: z.number().nullable().optional(),
        takeProfit1: z.number().nullable().optional(),
        takeProfit2: z.number().nullable().optional(),
        takeProfit3: z.number().nullable().optional(),
        leverage: z.number().nullable().optional(),
        riskLevel: z.string().nullable().optional(),
        timeframe: z.string().nullable().optional(),
        rationale: z.string().nullable().optional(),
      }),
      chatId: z.string().optional(),
    }),
  )
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const chatId = data.chatId || process.env.TELEGRAM_CHAT_ID
    if (!chatId) {
      throw new Error('No Telegram chat ID configured')
    }

    const message = formatSignalMessage(data.signal as Partial<Signals>, 'new')
    await sendTelegramMessage(chatId, message)

    return { success: true, message: 'Signal alert sent to Telegram' }
  })

// Send signal close alert
export const sendSignalCloseAlertFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      signal: z.object({
        asset: z.string(),
        direction: z.enum(['long', 'short']),
        result: z.enum(['win', 'loss', 'breakeven']),
        profitLossPercent: z.number().nullable().optional(),
      }),
      chatId: z.string().optional(),
    }),
  )
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const chatId = data.chatId || process.env.TELEGRAM_CHAT_ID
    if (!chatId) {
      throw new Error('No Telegram chat ID configured')
    }

    const message = formatSignalMessage(
      data.signal as Partial<Signals>,
      'close',
    )
    await sendTelegramMessage(chatId, message)

    return { success: true, message: 'Close alert sent to Telegram' }
  })

// Send custom message
export const sendTelegramMessageFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      message: z.string().min(1).max(4000),
      chatId: z.string().optional(),
    }),
  )
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const chatId = data.chatId || process.env.TELEGRAM_CHAT_ID
    if (!chatId) {
      throw new Error('No Telegram chat ID configured')
    }

    await sendTelegramMessage(chatId, data.message)

    return { success: true }
  })

// Test Telegram connection
export const testTelegramConnectionFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ chatId: z.string().optional() }))
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const chatId = data.chatId || process.env.TELEGRAM_CHAT_ID
    if (!chatId) {
      throw new Error('No Telegram chat ID configured')
    }

    const testMessage = `
<b>🔔 Connection Test</b>

✅ Telegram alerts are working!
Connected to Zenith Cryptos signal service.

<i>You will receive trading signals here.</i>`

    await sendTelegramMessage(chatId, testMessage)

    return { success: true, message: 'Test message sent successfully' }
  })

// Send market update
export const sendMarketUpdateFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      title: z.string(),
      content: z.string(),
      sentiment: z.enum(['bullish', 'bearish', 'neutral']).optional(),
      chatId: z.string().optional(),
    }),
  )
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const chatId = data.chatId || process.env.TELEGRAM_CHAT_ID
    if (!chatId) {
      throw new Error('No Telegram chat ID configured')
    }

    const sentimentEmoji =
      data.sentiment === 'bullish'
        ? '🟢'
        : data.sentiment === 'bearish'
          ? '🔴'
          : '⚪'

    const message = `
<b>📰 MARKET UPDATE</b>
${data.sentiment ? `${sentimentEmoji} Sentiment: ${data.sentiment.toUpperCase()}` : ''}
━━━━━━━━━━━━━━━━━━

<b>${data.title}</b>

${data.content}

━━━━━━━━━━━━━━━━━━
🌐 <b>Zenith Cryptos</b>`

    await sendTelegramMessage(chatId, message)

    return { success: true }
  })
