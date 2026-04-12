import { motion } from 'motion/react'
import {
  Check,
  Shield,
  Crown,
  Sparkles,
  ShieldCheck,
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { usePaywall } from '@/hooks/use-paywall'
import { getRevenueCat } from '@/lib/revenuecat'
import { useState } from 'react'
import { toast } from 'sonner'
import { useNavigate } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'

const offerings_meta = [
  {
    id: 'adfree',
    name: 'Ad-Free Lifetime',
    price: '$1',
    description: 'Clean, focused market analysis.',
    icon: Shield,
    color: 'teal',
    gradient: 'from-teal-500/20 to-cyan-500/20',
    border: 'border-teal-500/30',
    features: ['No more ads — forever', '5 AI signals per week', 'Crypto only'],
  },
  {
    id: 'premium',
    name: 'Premium Lifetime',
    price: '$10',
    description: 'The ultimate professional toolkit.',
    icon: Crown,
    color: 'amber',
    gradient: 'from-amber-500/20 to-orange-500/20',
    border: 'border-amber-500/50',
    popular: true,
    features: [
      'Unlimited AI Signals',
      'Smart Contract X-Ray',
      'Forex, Gold, Oil & More',
      'AI Trade Coach access',
      'Instant Telegram Alerts',
    ],
  },
]

export function ProPaywall() {
  const { isOpen, closePaywall } = usePaywall()
  const [loading, setLoading] = useState<string | null>(null)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const handlePurchase = async (tier: string) => {
    setLoading(tier)
    try {
      const purchases = await getRevenueCat()
      if (!purchases) throw new Error('Payment gateway initializing...')

      const offerings = await purchases.getOfferings()
      const currentOffering = offerings.current

      if (!currentOffering) {
        throw new Error('No active pricing offerings found.')
      }

      // Find the package that matches the tier ID or identifier
      const packageToBuy = currentOffering.availablePackages.find(
        (pkg) =>
          pkg.identifier.toLowerCase().includes(tier.toLowerCase()) ||
          pkg.rcBillingProduct?.identifier.toLowerCase().includes(tier.toLowerCase())
      ) || currentOffering.availablePackages[0]

      const result = await purchases.purchasePackage(packageToBuy)

      if (result && result.customerInfo) {
        toast.success(`Welcome to ${tier} Lifetime! Access unlocked.`)
        await queryClient.invalidateQueries({ queryKey: ['subscription-status'] })
        closePaywall()
        await navigate({ to: '/dashboard' })
      }
    } catch (err: any) {
      if (err?.code === 'USER_CANCELLED') return
      toast.error(err instanceof Error ? err.message : 'Transaction failed')
    } finally {
      setLoading(null)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closePaywall()}>
      <DialogContent className="max-w-xl bg-[#0A0F1C]/95 border-slate-800 backdrop-blur-xl p-0 overflow-hidden">
        <div className="relative p-8">
          {/* Background Glows */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-teal-500/10 rounded-full blur-[80px]" />
          <div className="absolute bottom-0 right-0 w-48 h-48 bg-amber-500/5 rounded-full blur-[80px]" />

          <DialogHeader className="relative text-center mb-8">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-400 to-cyan-400 flex items-center justify-center mb-4 shadow-lg shadow-teal-500/20">
              <Sparkles className="w-6 h-6 text-black" />
            </div>
            <DialogTitle className="text-3xl font-black text-white tracking-tight">
              Upgrade to <span className="bg-gradient-to-r from-teal-400 to-amber-400 bg-clip-text text-transparent">Zenith Pro</span>
            </DialogTitle>
            <DialogDescription className="text-slate-400 text-lg mt-2">
              Pay once. Trade with elite precision forever.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {offerings_meta.map((tier) => (
              <motion.div
                key={tier.id}
                whileHover={{ y: -4 }}
                className={`relative p-6 rounded-2xl border ${tier.border} bg-gradient-to-b ${tier.gradient} flex flex-col`}
              >
                {tier.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-3 py-1 rounded-full bg-amber-500 text-black text-[10px] font-black uppercase tracking-wider">
                      Best Value
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-2 rounded-lg bg-black/40 text-${tier.color}-400`}>
                    <tier.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm">{tier.name}</h3>
                    <p className="text-[10px] text-slate-400">{tier.price} one-time</p>
                  </div>
                </div>

                <ul className="space-y-2 mb-6 flex-grow">
                  {tier.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-[11px] text-slate-300">
                      <Check className={`w-3 h-3 mt-0.5 text-${tier.color}-400 flex-shrink-0`} />
                      {f}
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => void handlePurchase(tier.id)}
                  disabled={!!loading}
                  className={`w-full h-10 text-xs font-bold ${
                    tier.id === 'premium'
                      ? 'bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-black'
                      : 'bg-white hover:bg-slate-200 text-black'
                  }`}
                >
                  {loading === tier.id ? (
                    <Loader2 className="w-3 h-3 animate-spin mr-2" />
                  ) : null}
                  Unlock {tier.id === 'premium' ? 'Everything' : 'Ad-Free'}
                </Button>
              </motion.div>
            ))}
          </div>

          <div className="text-center">
            <button
              onClick={closePaywall}
              className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
            >
              Continue with Free Tier (Ad-Supported)
            </button>
          </div>

          <div className="mt-6 flex items-center justify-center gap-4 py-3 border-t border-slate-800/50 opacity-60">
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
              <ShieldCheck className="w-3 h-3 text-teal-400" />
              Direct Checkout
            </div>
            <div className="w-px h-3 bg-slate-800" />
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
              <Sparkles className="w-3 h-3 text-amber-400" />
              Lifetime Access
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function Loader2(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  )
}
