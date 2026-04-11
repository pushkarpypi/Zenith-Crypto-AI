import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { sql, mapFromSnakeToCamel } from '../lib/db'
import { authMiddleware } from './auth'
import type { Signals } from '../lib/db.types'
import { randomUUID } from 'crypto'

// Schema for creating a signal
const createSignalSchema = z.object({
  asset: z.string().min(1, 'Asset is required').max(20),
  assetType: z.enum(['crypto', 'forex', 'commodity']),
  direction: z.enum(['long', 'short']),
  entryPrice: z.number().positive('Entry price must be positive'),
  targetPrice: z.number().positive().nullable().optional(),
  stopLoss: z.number().positive().nullable().optional(),
  takeProfit1: z.number().positive().nullable().optional(),
  takeProfit2: z.number().positive().nullable().optional(),
  takeProfit3: z.number().positive().nullable().optional(),
  leverage: z.number().min(1).max(125).nullable().optional(),
  rationale: z.string().max(2000).nullable().optional(),
  timeframe: z.string().nullable().optional(),
  riskLevel: z.enum(['low', 'medium', 'high']).nullable().optional(),
  tags: z.array(z.string()).nullable().optional(),
})

// Schema for updating a signal
const updateSignalSchema = z.object({
  id: z.string(),
  status: z.enum(['active', 'closed', 'cancelled']).optional(),
  result: z.enum(['win', 'loss', 'breakeven']).nullable().optional(),
  profitLossPercent: z.number().nullable().optional(),
  closedAt: z.string().nullable().optional(),
})

export const createSignalFn = createServerFn({ method: 'POST' })
  .inputValidator(createSignalSchema)
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const id = randomUUID()
    const rows = await sql`
      INSERT INTO signals (
        id, created_by, asset, asset_type, direction, entry_price, target_price,
        stop_loss, take_profit1, take_profit2, take_profit3, leverage, rationale,
        timeframe, risk_level, tags
      ) VALUES (
        ${id}, ${currentUser.$id}, ${data.asset.toUpperCase().trim()}, ${data.assetType},
        ${data.direction}, ${data.entryPrice}, ${data.targetPrice ?? null},
        ${data.stopLoss ?? null}, ${data.takeProfit1 ?? null}, ${data.takeProfit2 ?? null},
        ${data.takeProfit3 ?? null}, ${data.leverage ?? null}, ${data.rationale?.trim() ?? null},
        ${data.timeframe ?? null}, ${data.riskLevel ?? null}, ${data.tags ?? null}
      )
      RETURNING *
    `

    return { signal: mapFromSnakeToCamel<Signals>(rows[0]) }
  })

export const updateSignalFn = createServerFn({ method: 'POST' })
  .inputValidator(updateSignalSchema)
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const existing = await sql`SELECT created_by FROM signals WHERE id = ${data.id}`
    if (existing.length === 0 || existing[0].created_by !== currentUser.$id) {
      throw new Error('You can only update your own signals')
    }

    const rows = await sql`
      UPDATE signals SET
        status = COALESCE(${data.status ?? null}, status),
        result = COALESCE(${data.result ?? null}, result),
        profit_loss_percent = COALESCE(${data.profitLossPercent ?? null}, profit_loss_percent),
        closed_at = COALESCE(${data.closedAt ? new Date(data.closedAt) : null}, closed_at),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${data.id}
      RETURNING *
    `

    return { signal: mapFromSnakeToCamel<Signals>(rows[0]) }
  })

export const deleteSignalFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const existing = await sql`SELECT created_by FROM signals WHERE id = ${data.id}`
    if (existing.length === 0 || existing[0].created_by !== currentUser.$id) {
      throw new Error('You can only delete your own signals')
    }

    await sql`DELETE FROM signals WHERE id = ${data.id}`
    return { success: true }
  })

export const getUserSignalsFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const rows = await sql`
      SELECT * FROM signals
      WHERE created_by = ${currentUser.$id}
      ORDER BY created_at DESC
    `

    return { signals: rows.map(r => mapFromSnakeToCamel<Signals>(r)), total: rows.length }
  },
)

export const getActiveSignalsFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const rows = await sql`
      SELECT * FROM signals
      WHERE status = 'active'
      ORDER BY created_at DESC
      LIMIT 50
    `

    return { signals: rows.map(r => mapFromSnakeToCamel<Signals>(r)), total: rows.length }
  },
)

export const getSignalByIdFn = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const rows = await sql`SELECT * FROM signals WHERE id = ${data.id}`
    if (rows.length === 0) throw new Error('Signal not found')
    
    return { signal: mapFromSnakeToCamel<Signals>(rows[0]) }
  })

export const getSignalStatsFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const rows = await sql`
      SELECT status, result, profit_loss_percent
      FROM signals
      WHERE created_by = ${currentUser.$id}
    `

    const signals = rows
    const total = signals.length
    const active = signals.filter((s) => s.status === 'active').length
    const closed = signals.filter((s) => s.status === 'closed').length
    const wins = signals.filter((s) => s.result === 'win').length
    const losses = signals.filter((s) => s.result === 'loss').length

    const winRate = closed > 0 ? (wins / closed) * 100 : 0

    const totalPnL = signals
      .filter((s) => s.profit_loss_percent !== null)
      .reduce((sum, s) => sum + (Number(s.profit_loss_percent) || 0), 0)

    return {
      total,
      active,
      closed,
      wins,
      losses,
      winRate: Math.round(winRate * 10) / 10,
      totalPnL: Math.round(totalPnL * 100) / 100,
    }
  },
)

export const closeSignalFn = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      id: z.string(),
      result: z.enum(['win', 'loss', 'breakeven']),
      profitLossPercent: z.number(),
    }),
  )
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const existing = await sql`SELECT created_by FROM signals WHERE id = ${data.id}`
    if (existing.length === 0 || existing[0].created_by !== currentUser.$id) {
      throw new Error('You can only close your own signals')
    }

    const rows = await sql`
      UPDATE signals SET
        status = 'closed',
        result = ${data.result},
        profit_loss_percent = ${data.profitLossPercent},
        closed_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${data.id}
      RETURNING *
    `

    return { signal: mapFromSnakeToCamel<Signals>(rows[0]) }
  })
