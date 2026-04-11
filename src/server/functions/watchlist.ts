import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { sql, mapFromSnakeToCamel } from '../lib/db'
import { authMiddleware } from './auth'
import type { Watchlist } from '../lib/db.types'
import { randomUUID } from 'crypto'

const addToWatchlistSchema = z.object({
  asset: z.string().min(1).max(20),
  assetType: z.enum(['crypto', 'forex', 'commodity']),
  alertPrice: z.number().positive().nullable().optional(),
  alertDirection: z.enum(['above', 'below']).nullable().optional(),
  notes: z.string().max(500).nullable().optional(),
})

const updateWatchlistSchema = z.object({
  id: z.string(),
  alertPrice: z.number().positive().nullable().optional(),
  alertDirection: z.enum(['above', 'below']).nullable().optional(),
  notes: z.string().max(500).nullable().optional(),
})

export const addToWatchlistFn = createServerFn({ method: 'POST' })
  .inputValidator(addToWatchlistSchema)
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const id = randomUUID()
    const rows = await sql`
      INSERT INTO watchlist (
        id, created_by, asset, asset_type, alert_price, alert_direction, notes
      ) VALUES (
        ${id}, ${currentUser.$id}, ${data.asset.toUpperCase().trim()},
        ${data.assetType}, ${data.alertPrice ?? null}, ${data.alertDirection ?? null},
        ${data.notes?.trim() ?? null}
      )
      RETURNING *
    `

    const row = mapFromSnakeToCamel<Watchlist>(rows[0])
    return {
      item: {
        id: row.$id,
        createdBy: row.createdBy,
        asset: row.asset,
        assetType: row.assetType,
        alertPrice: row.alertPrice,
        alertDirection: row.alertDirection,
        notes: row.notes,
        createdAt: row.$createdAt,
      },
    }
  })

export const updateWatchlistItemFn = createServerFn({ method: 'POST' })
  .inputValidator(updateWatchlistSchema)
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const existing = await sql`SELECT created_by FROM watchlist WHERE id = ${data.id}`
    if (existing.length === 0 || existing[0].created_by !== currentUser.$id) {
      throw new Error('Forbidden')
    }

    const rows = await sql`
      UPDATE watchlist SET
        alert_price = COALESCE(${data.alertPrice ?? null}, alert_price),
        alert_direction = COALESCE(${data.alertDirection ?? null}, alert_direction),
        notes = COALESCE(${data.notes ?? null}, notes),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${data.id}
      RETURNING *
    `

    const row = mapFromSnakeToCamel<Watchlist>(rows[0])
    return {
      item: {
        id: row.$id,
        asset: row.asset,
        assetType: row.assetType,
        alertPrice: row.alertPrice,
        alertDirection: row.alertDirection,
        notes: row.notes,
      },
    }
  })

export const removeFromWatchlistFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const existing = await sql`SELECT created_by FROM watchlist WHERE id = ${data.id}`
    if (existing.length === 0 || existing[0].created_by !== currentUser.$id) {
      throw new Error('Forbidden')
    }

    await sql`DELETE FROM watchlist WHERE id = ${data.id}`
    return { success: true }
  })

export const getWatchlistFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const rows = await sql`
      SELECT * FROM watchlist
      WHERE created_by = ${currentUser.$id}
      ORDER BY created_at DESC
    `

    return {
      items: rows.map((r) => {
        const row = mapFromSnakeToCamel<Watchlist>(r)
        return {
          id: row.$id,
          createdBy: row.createdBy,
          asset: row.asset,
          assetType: row.assetType,
          alertPrice: row.alertPrice,
          alertDirection: row.alertDirection,
          notes: row.notes,
          createdAt: row.$createdAt,
        }
      }),
    }
  },
)
