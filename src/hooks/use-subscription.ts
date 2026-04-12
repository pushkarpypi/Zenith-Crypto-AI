import { useQuery } from '@tanstack/react-query'
import { getRevenueCat } from '@/lib/revenuecat'

export function useSubscription() {
  return useQuery({
    queryKey: ['subscription-status'],
    queryFn: async () => {
      // Return default 'free' state if on server
      if (typeof window === 'undefined') return { tier: 'free' }
      
      try {
        const purchases = await getRevenueCat()
        if (!purchases) return { tier: 'free' }
        
        const customerInfo = await purchases.getCustomerInfo()
        const active = customerInfo.entitlements.active
        
        // Map RC entitlements to our local tier system (1-10)
        if ('zenithcryptoai Pro' in active || 'premium' in active) return { tier: 'premium' }
        if ('adfree' in active) return { tier: 'adfree' }
        
        return { tier: 'free' }
      } catch (e) {
        console.error('[SubscriptionHook] Error:', e)
        return { tier: 'free' }
      }
    },
    // Only run on client since RevenueCat is browser-only
    enabled: typeof window !== 'undefined',
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
  })
}
