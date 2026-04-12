let isConfigured = false

export async function initRevenueCat(userId?: string) {
  // SSR Guard: RevenueCat Web SDK is browser-only
  if (typeof window === 'undefined') return null
  if (isConfigured) {
    const { Purchases } = await import('@revenuecat/purchases-js')
    return Purchases.getSharedInstance()
  }

  const apiKey = import.meta.env.VITE_REVENUECAT_PUBLIC_KEY
  if (!apiKey) {
    console.warn('VITE_REVENUECAT_PUBLIC_KEY is missing')
    return null
  }

  const { Purchases } = await import('@revenuecat/purchases-js')
  
  // Use the logged-in user ID or generate an anonymous one
  const appUserId = userId || Purchases.generateRevenueCatAnonymousAppUserId()

  console.log(`[RevenueCat] Configuring SDK for user: ${appUserId}`)

  const purchases = Purchases.configure({
    apiKey,
    appUserId,
  })

  isConfigured = true
  return purchases
}

export async function getRevenueCat() {
  if (typeof window === 'undefined') return null
  if (!isConfigured) {
    return initRevenueCat()
  }
  const { Purchases } = await import('@revenuecat/purchases-js')
  return Purchases.getSharedInstance()
}

/**
 * Helper to check if the current user has the Pro entitlement active
 */
export async function isUserPro(): Promise<boolean> {
  if (typeof window === 'undefined') return false
  
  const purchases = await getRevenueCat()
  if (!purchases) return false

  try {
    const customerInfo = await purchases.getCustomerInfo()
    return 'zenithcryptoai Pro' in customerInfo.entitlements.active || 
           'premium' in customerInfo.entitlements.active
  } catch (error) {
    console.error('[RevenueCat] Check Entitlement Error:', error)
    return false
  }
}
