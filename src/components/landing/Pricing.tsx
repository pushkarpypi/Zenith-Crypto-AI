import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  Check,
  X,
  Zap,
  Shield,
  Crown,
  Sparkles,
  Star,
  Infinity as InfinityIcon,
  Loader2,
  ExternalLink,
  Lock,
  Globe,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import {
  getSubscriptionStatusFn,
  createCheckoutFn,
} from '@/server/functions/revenuecat'
import { toast } from 'sonner'

const plans = [
  {
    id: 'free' as const,
    name: 'Free',
    tagline: 'Start trading with AI signals',
    price: '$0',
    priceNote: 'forever',
    lifetimeBadge: null,
    icon: Zap,
    gradient: 'from-slate-500 to-slate-600',
    border: 'border-slate-700/50',
    cardBg: 'bg-slate-800/20',
    buttonClass:
      'border border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white',
    buttonText: 'Get Started Free',
    accentNote: '📢 Supported by non-intrusive ads',
    popular: false,
    features: [
      { text: '5 AI signals per week', included: true },
      { text: 'Crypto signals only (BTC, ETH, SOL...)', included: true },
      { text: 'Spot Buy/Sell signals', included: true },
      { text: 'Paper trading terminal (real prices)', included: true },
      { text: 'Live crypto market prices', included: true },
      { text: 'Community forum access', included: true },
      { text: 'Daily market briefing', included: true },
      { text: 'Ad-free experience', included: false },
      { text: 'Unlimited signals', included: false },
      { text: 'Forex & currency pair signals', included: false },
      { text: 'Gold & silver signals', included: false },
      { text: 'Futures (leveraged) signals', included: false },
      { text: 'Options Call/Put strategies', included: false },
      { text: 'Bull/Bear spread strategies', included: false },
      { text: 'Hedging strategies', included: false },
      { text: 'Telegram live alerts', included: false },
      { text: 'AI Trade Coach', included: false },
      { text: 'Priority support', included: false },
    ],
  },
  {
    id: 'adfree' as const,
    name: 'Ad-Free',
    tagline: 'Clean, distraction-free trading',
    price: '$1',
    priceNote: 'one-time · lifetime',
    lifetimeBadge: 'Pay Once, Use Forever',
    icon: Shield,
    gradient: 'from-teal-500 to-cyan-500',
    border: 'border-teal-500/50',
    cardBg: 'bg-gradient-to-b from-teal-500/10 to-slate-800/40',
    buttonClass: 'bg-teal-500 hover:bg-teal-400 text-black font-bold',
    buttonText: 'Buy Ad-Free — $1',
    accentNote: '✨ No recurring fees. Ever.',
    popular: true,
    features: [
      { text: '5 AI signals per week', included: true },
      { text: 'Crypto signals (BTC, ETH, SOL...)', included: true },
      { text: 'Spot Buy/Sell signals', included: true },
      { text: 'Paper trading terminal (real prices)', included: true },
      { text: 'Live crypto market prices', included: true },
      { text: 'Community forum access', included: true },
      { text: 'Daily market briefing', included: true },
      { text: 'Ad-free experience', included: true },
      { text: 'Unlimited signals', included: false },
      { text: 'Forex & currency pair signals', included: false },
      { text: 'Gold & silver signals', included: false },
      { text: 'Futures (leveraged) signals', included: false },
      { text: 'Options Call/Put strategies', included: false },
      { text: 'Bull/Bear spread strategies', included: false },
      { text: 'Hedging strategies', included: false },
      { text: 'Telegram live alerts', included: false },
      { text: 'AI Trade Coach', included: false },
      { text: 'Priority support', included: false },
    ],
  },
  {
    id: 'premium' as const,
    name: 'Premium',
    tagline: 'Everything. No compromises.',
    price: '$10',
    priceNote: 'one-time · lifetime',
    lifetimeBadge: 'All Features. One Price.',
    icon: Crown,
    gradient: 'from-amber-400 to-orange-500',
    border: 'border-amber-500/50',
    cardBg: 'bg-gradient-to-b from-amber-500/10 to-slate-800/40',
    buttonClass:
      'bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-black font-bold',
    buttonText: 'Go Premium — $10',
    accentNote: '🏆 Best value for serious traders',
    popular: false,
    features: [
      { text: 'Unlimited AI signals — forever', included: true },
      { text: 'Crypto: 15+ assets (BTC, ETH, SOL, BNB...)', included: true },
      { text: 'Forex: EUR/USD, GBP/USD, USD/JPY + more', included: true },
      {
        text: 'Commodities: Gold (XAU/USD) & Silver (XAG/USD)',
        included: true,
      },
      { text: 'Crude Oil (WTI) & Natural Gas signals', included: true },
      { text: 'Spot Buy & Sell signals', included: true },
      { text: 'Futures Long & Short (up to 100x leverage)', included: true },
      { text: 'Options Call & Put strategies', included: true },
      { text: 'Bull Spread & Bear Spread strategies', included: true },
      { text: 'Hedging strategies & correlation plays', included: true },
      { text: 'Ad-free experience', included: true },
      { text: 'Telegram live alerts (instant push)', included: true },
      { text: 'AI Trade Coach & post-trade analysis', included: true },
      { text: 'Full sentiment analysis suite', included: true },
      { text: 'Priority support', included: true },
    ],
  },
]

// type PlanId = 'free' | 'adfree' | 'premium'

function PlanButton({
  plan,
  currentTier,
  isSignedIn,
}: {
  plan: (typeof plans)[0]
  currentTier: string | null
  isSignedIn: boolean
}) {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const owned = currentTier === plan.id
  const isUpgrade = currentTier === 'adfree' && plan.id === 'premium'

  const handlePurchase = async () => {
    if (!isSignedIn) {
      await navigate({ to: '/sign-up' })
      return
    }
    if (plan.id === 'free') {
      await navigate({ to: '/dashboard' })
      return
    }
    setLoading(true)
    try {
      const result = await createCheckoutFn({
        data: { tier: plan.id as 'adfree' | 'premium' },
      })
      if (result.alreadyOwned) {
        toast.info('You already own this plan! Redirecting to dashboard...')
        await navigate({ to: '/dashboard' })
        return
      }
      window.open(result.checkoutUrl, '_blank', 'noopener,noreferrer')
      toast.success(
        'Checkout opened in new tab. Return here after payment to activate.',
        { duration: 8000 },
      )
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to start checkout',
      )
    } finally {
      setLoading(false)
    }
  }

  if (owned) {
    return (
      <Button
        className="w-full py-6 text-sm mb-8 bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 cursor-default"
        size="lg"
        disabled
      >
        <Check className="w-4 h-4 mr-2" />
        Current Plan
      </Button>
    )
  }

  return (
    <Button
      className={`w-full py-6 text-sm mb-8 ${plan.buttonClass}`}
      size="lg"
      onClick={() => void handlePurchase()}
      disabled={loading}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      ) : plan.id !== 'free' ? (
        <Lock className="w-4 h-4 mr-2" />
      ) : null}
      {loading
        ? 'Opening checkout...'
        : isUpgrade
          ? `Upgrade — ${plan.price}`
          : plan.buttonText}
      {plan.id !== 'free' && !loading && (
        <ExternalLink className="w-3 h-3 ml-2 opacity-60" />
      )}
    </Button>
  )
}

export function Pricing() {
  const { data: subData } = useQuery({
    queryKey: ['subscription-status'],
    queryFn: () => getSubscriptionStatusFn(),
    retry: false,
  })

  const currentTier = subData?.tier ?? null
  const isSignedIn = subData !== undefined

  return (
    <section id="pricing" className="py-28 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F1C] via-[#0D1321] to-[#0A0F1C]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-teal-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-20 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-20"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            Simple, Honest Pricing
          </div>
          <h2 className="text-4xl md:text-6xl font-black text-white mb-5 leading-tight tracking-tight">
            Pay Once.
            <br />
            <span className="bg-gradient-to-r from-teal-400 via-cyan-400 to-amber-400 bg-clip-text text-transparent">
              Trade Forever.
            </span>
          </h2>
          <p className="text-lg text-slate-400 max-w-xl mx-auto leading-relaxed">
            No monthly fees. No subscriptions. No surprises. Pick your tier once
            and keep it for life.
          </p>

          {/* Asset classes premium teaser */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {[
              '🪙 Crypto',
              '💱 Forex',
              '🥇 Gold',
              '🥈 Silver',
              '🛢️ Oil',
              '📊 Indices',
            ].map((label) => (
              <span
                key={label}
                className="px-3 py-1 rounded-full bg-slate-800/60 border border-slate-700/50 text-slate-300 text-xs font-medium"
              >
                {label}
              </span>
            ))}
            <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-medium">
              + More with Premium
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-medium">
              <InfinityIcon className="w-3.5 h-3.5" />
              Lifetime Access
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-700/50 border border-slate-600/50 text-slate-300 text-xs font-medium">
              <Star className="w-3.5 h-3.5 text-amber-400" />
              No Recurring Charges
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-700/50 border border-slate-600/50 text-slate-300 text-xs font-medium">
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              All Markets
            </div>
          </div>
        </motion.div>

        {/* Current plan banner */}
        <AnimatePresence>
          {currentTier && currentTier !== 'free' && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-10 text-center"
            >
              <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
                <Check className="w-5 h-5 text-emerald-400" />
                <span className="text-emerald-300 font-semibold">
                  You're on the{' '}
                  <span className="capitalize font-black">{currentTier}</span>{' '}
                  plan — enjoy your lifetime access!
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cards */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 items-start">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: index * 0.12 }}
              className={`relative rounded-2xl border p-8 ${plan.cardBg} ${plan.border} ${
                plan.popular
                  ? 'shadow-2xl shadow-teal-500/10 scale-[1.03] md:scale-[1.04]'
                  : ''
              } transition-all duration-300 hover:shadow-xl`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                  <span className="px-5 py-1.5 rounded-full bg-gradient-to-r from-teal-400 to-cyan-400 text-black text-xs font-bold tracking-wide shadow-lg">
                    ✶ Most Popular
                  </span>
                </div>
              )}

              {plan.lifetimeBadge && (
                <div
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold mb-4 ${
                    plan.id === 'premium'
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      : 'bg-teal-500/20 text-teal-400 border border-teal-500/30'
                  }`}
                >
                  <InfinityIcon className="w-3 h-3" />
                  {plan.lifetimeBadge}
                </div>
              )}

              <div className="flex items-start justify-between mb-5">
                <div>
                  <div
                    className={`inline-flex p-2.5 rounded-xl bg-gradient-to-br ${plan.gradient} mb-3`}
                  >
                    <plan.icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-2xl font-black text-white">
                    {plan.name}
                  </h3>
                  <p className="text-sm text-slate-400 mt-0.5">
                    {plan.tagline}
                  </p>
                </div>
              </div>

              <div className="mb-6">
                <div className="flex items-end gap-2">
                  <span className="text-5xl font-black text-white">
                    {plan.price}
                  </span>
                </div>
                <p className="text-sm text-slate-400 mt-1">{plan.priceNote}</p>
                <p className="text-xs text-slate-500 mt-2 italic">
                  {plan.accentNote}
                </p>
              </div>

              <PlanButton
                plan={plan}
                currentTier={currentTier}
                isSignedIn={isSignedIn}
              />

              <div className="border-t border-slate-700/50 mb-6" />

              <ul className="space-y-2.5">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    {feature.included ? (
                      <div
                        className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center bg-gradient-to-br ${plan.gradient}`}
                      >
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    ) : (
                      <div className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center bg-slate-800">
                        <X className="w-3 h-3 text-slate-600" />
                      </div>
                    )}
                    <span
                      className={`text-sm leading-relaxed ${
                        feature.included ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      {feature.text}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Bottom trust line */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="mt-16 text-center"
        >
          <div className="inline-flex flex-wrap items-center justify-center gap-6 px-8 py-5 rounded-2xl bg-slate-800/30 border border-slate-700/40">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Shield className="w-4 h-4 text-teal-400" />
              Secure one-time payment
            </div>
            <div className="w-px h-4 bg-slate-700 hidden md:block" />
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <InfinityIcon className="w-4 h-4 text-teal-400" />
              Lifetime access, no renewals
            </div>
            <div className="w-px h-4 bg-slate-700 hidden md:block" />
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Globe className="w-4 h-4 text-cyan-400" />
              All markets: Crypto, Forex, Gold, Silver
            </div>
            <div className="w-px h-4 bg-slate-700 hidden md:block" />
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              30-day satisfaction guarantee
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
