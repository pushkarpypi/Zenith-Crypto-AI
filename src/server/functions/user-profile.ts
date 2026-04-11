import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { sql, mapFromSnakeToCamel } from '../lib/db'
import { authMiddleware } from './auth'
import type { UserProfiles } from '../lib/db.types'

const upsertProfileSchema = z.object({
  displayName: z.string().min(1).max(60).nullable().optional(),
  avatarUrl: z.string().url().nullable().optional(),
  subscriptionTier: z.enum(['free', 'adfree', 'premium']).nullable().optional(),
  telegramChatId: z.string().max(30).nullable().optional(),
  notificationsEnabled: z.boolean().optional(),
  preferredAssets: z.array(z.string()).nullable().optional(),
  riskTolerance: z
    .enum(['conservative', 'moderate', 'aggressive'])
    .nullable()
    .optional(),
  isAdmin: z.boolean().optional(),
})

export const getUserProfileFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const rows = await sql`
      SELECT * FROM user_profiles WHERE created_by = ${currentUser.$id} LIMIT 1
    `

    if (rows.length === 0) return { profile: null }

    const row = mapFromSnakeToCamel<UserProfiles>(rows[0])
    return {
      profile: {
        id: row.$id,
        createdBy: row.createdBy,
        displayName: row.displayName,
        avatarUrl: row.avatarUrl,
        subscriptionTier: row.subscriptionTier,
        telegramChatId: row.telegramChatId,
        notificationsEnabled: row.notificationsEnabled,
        preferredAssets: row.preferredAssets,
        riskTolerance: row.riskTolerance,
        isAdmin: row.isAdmin,
        createdAt: row.$createdAt,
        updatedAt: row.$updatedAt,
      },
    }
  },
)

export const upsertUserProfileFn = createServerFn({ method: 'POST' })
  .inputValidator(upsertProfileSchema)
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const existing = await sql`SELECT id FROM user_profiles WHERE created_by = ${currentUser.$id} LIMIT 1`

    if (existing.length > 0) {
      const profileId = existing[0].id

      const rows = await sql`
        UPDATE user_profiles SET
          display_name = COALESCE(${data.displayName ?? null}, display_name),
          avatar_url = COALESCE(${data.avatarUrl ?? null}, avatar_url),
          subscription_tier = COALESCE(${data.subscriptionTier ?? null}, subscription_tier),
          telegram_chat_id = COALESCE(${data.telegramChatId ?? null}, telegram_chat_id),
          notifications_enabled = COALESCE(${data.notificationsEnabled ?? null}, notifications_enabled),
          preferred_assets = COALESCE(${data.preferredAssets ?? null}, preferred_assets),
          risk_tolerance = COALESCE(${data.riskTolerance ?? null}, risk_tolerance),
          is_admin = COALESCE(${data.isAdmin ?? null}, is_admin),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ${profileId}
        RETURNING *
      `

      const row = mapFromSnakeToCamel<UserProfiles>(rows[0])
      return {
        profile: {
          id: row.$id,
          createdBy: row.createdBy,
          displayName: row.displayName,
          avatarUrl: row.avatarUrl,
          subscriptionTier: row.subscriptionTier,
          telegramChatId: row.telegramChatId,
          notificationsEnabled: row.notificationsEnabled,
          preferredAssets: row.preferredAssets,
          riskTolerance: row.riskTolerance,
          isAdmin: row.isAdmin,
        },
      }
    } else {
      const rows = await sql`
        INSERT INTO user_profiles (
          id, created_by, display_name, avatar_url, subscription_tier, 
          telegram_chat_id, notifications_enabled, preferred_assets, 
          risk_tolerance, is_admin
        ) VALUES (
          ${currentUser.$id}, ${currentUser.$id}, ${data.displayName ?? null},
          ${data.avatarUrl ?? null}, ${data.subscriptionTier ?? 'free'},
          ${data.telegramChatId ?? null}, ${data.notificationsEnabled ?? true},
          ${data.preferredAssets ?? null}, ${data.riskTolerance ?? null},
          ${data.isAdmin ?? false}
        )
        RETURNING *
      `

      const row = mapFromSnakeToCamel<UserProfiles>(rows[0])
      return {
        profile: {
          id: row.$id,
          createdBy: row.createdBy,
          displayName: row.displayName,
          avatarUrl: row.avatarUrl,
          subscriptionTier: row.subscriptionTier,
          telegramChatId: row.telegramChatId,
          notificationsEnabled: row.notificationsEnabled,
          preferredAssets: row.preferredAssets,
          riskTolerance: row.riskTolerance,
          isAdmin: row.isAdmin,
        },
      }
    }
  })
