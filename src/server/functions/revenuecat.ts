import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { authMiddleware } from './auth'
import { sql } from '../lib/db'

const RC_API_BASE = 'https://api.revenuecat.com/v1'

// Tier → RevenueCat product/entitlement mapping
const PRODUCT_IDS: Record<string, string> = {
  adfree: 'zenith_adfree_lifetime',
  premium: 'zenith_premium_lifetime',
}

const ENTITLEMENT_TO_TIER: Record<string, string> = {
  adfree: 'adfree',
  premium: 'premium',
  zenith_adfree_lifetime: 'adfree',
  zenith_premium_lifetime: 'premium',
}

function getAppUrl(): string {
  return process.env.VITE_PUBLIC_APP_URL ?? 'https://zenithcryptoai.in'
}

export const createCheckoutFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ tier: z.enum(['adfree', 'premium']) }))
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const apiKey = process.env.REVENUECAT_SECRET_KEY
    if (!apiKey) throw new Error('RevenueCat API key not configured')

    const appUserId = `zenith_${currentUser.$id}`
    const productId = PRODUCT_IDS[data.tier]
    const appUrl = getAppUrl()

    // Ensure customer exists in RevenueCat using v1 API
    await fetch(`${RC_API_BASE}/subscribers/${appUserId}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'X-Platform': 'web',
        'Content-Type': 'application/json',
      },
    })

    // Check for existing entitlement
    const customerRes = await fetch(`${RC_API_BASE}/subscribers/${appUserId}`, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'X-Platform': 'web',
      },
    })

    if (customerRes.ok) {
      const customerData = (await customerRes.json()) as {
        subscriber?: {
          entitlements?: Record<string, { expires_date?: string | null }>
        }
      }
      const activeEntitlements = customerData.subscriber?.entitlements ?? {}
      const activeTier = Object.keys(activeEntitlements).find(
        (key) => ENTITLEMENT_TO_TIER[key],
      )
      if (activeTier) {
        return {
          alreadyOwned: true,
          tier: ENTITLEMENT_TO_TIER[activeTier] ?? data.tier,
          checkoutUrl: `${appUrl}/dashboard`,
        }
      }
    }

    const checkoutUrl = `https://pay.revenuecat.com/checkout/${productId}?app_user_id=${encodeURIComponent(appUserId)}&success_url=${encodeURIComponent(`${appUrl}/dashboard?payment=success`)}&cancel_url=${encodeURIComponent(`${appUrl}/pricing`)}`

    return {
      alreadyOwned: false,
      tier: data.tier,
      checkoutUrl,
      productId,
    }
  })

export const verifyAndSyncSubscriptionFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ tier: z.enum(['adfree', 'premium', 'free']) }))
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const apiKey = process.env.REVENUECAT_SECRET_KEY
    if (!apiKey) throw new Error('RevenueCat API key not configured')

    const appUserId = `zenith_${currentUser.$id}`
    let verifiedTier: string = data.tier

    try {
      const customerRes = await fetch(
        `${RC_API_BASE}/subscribers/${appUserId}`,
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'X-Platform': 'web',
          },
        },
      )

      if (customerRes.ok) {
        const customerData = (await customerRes.json()) as {
          subscriber?: {
            entitlements?: Record<string, { expires_date?: string | null }>
          }
        }
        const active = customerData.subscriber?.entitlements ?? {}
        if (active['premium']) {
          verifiedTier = 'premium'
        } else if (active['adfree']) {
          verifiedTier = 'adfree'
        } else {
          for (const key of Object.keys(active)) {
            if (ENTITLEMENT_TO_TIER[key]) {
              verifiedTier = ENTITLEMENT_TO_TIER[key]
              break
            }
          }
        }
      }
    } catch {
      // If RC check fails, fall back to claimed tier
    }

    const existing = await sql`SELECT id FROM user_profiles WHERE created_by = ${currentUser.$id} LIMIT 1`

    if (existing.length > 0) {
      await sql`
        UPDATE user_profiles SET subscription_tier = ${verifiedTier}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${existing[0].id}
      `
    } else {
      await sql`
        INSERT INTO user_profiles (
          id, created_by, subscription_tier, notifications_enabled, is_admin
        ) VALUES (
          ${currentUser.$id}, ${currentUser.$id}, ${verifiedTier}, true, false
        )
      `
    }

    return { success: true, tier: verifiedTier }
  })

export const getSubscriptionStatusFn = createServerFn({
  method: 'GET',
}).handler(async () => {
  const { currentUser } = await authMiddleware()
  if (!currentUser) throw new Error('Unauthorized')

  const existing = await sql`SELECT subscription_tier FROM user_profiles WHERE created_by = ${currentUser.$id} LIMIT 1`

  const tier = existing.length > 0 ? (existing[0].subscription_tier ?? 'free') : 'free'
  return { tier, userId: currentUser.$id }
})
