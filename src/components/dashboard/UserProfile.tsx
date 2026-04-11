import { useState, useEffect, useCallback } from 'react'
import { motion } from 'motion/react'
import {
  User,
  Shield,
  Bell,
  TrendingUp,
  Save,
  CheckCircle,
  Sparkles,
  Target,
  Zap,
  ChevronRight,
  Star,
  Crown,
  BarChart2,
  MessageCircle,
  AlertCircle,
  ExternalLink,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Link } from '@tanstack/react-router'
import { toast } from 'sonner'
import {
  getUserProfileFn,
  upsertUserProfileFn,
} from '@/server/functions/user-profile'

interface Profile {
  id: string
  createdBy: string
  displayName: string | null
  avatarUrl: string | null
  subscriptionTier: string | null
  telegramChatId: string | null
  notificationsEnabled: boolean
  preferredAssets: string[] | null
  riskTolerance: string | null
  isAdmin: boolean
  createdAt?: string
  updatedAt?: string
}

const RISK_PROFILES = [
  {
    id: 'conservative',
    label: 'Conservative',
    description: 'Low risk, steady returns. Max 5x leverage.',
    icon: Shield,
    color: 'from-blue-500 to-cyan-500',
    border: 'border-blue-500/30',
    bg: 'bg-blue-500/10',
    text: 'text-blue-400',
  },
  {
    id: 'moderate',
    label: 'Moderate',
    description: 'Balanced risk/reward. Up to 10x leverage.',
    icon: BarChart2,
    color: 'from-amber-500 to-orange-500',
    border: 'border-amber-500/30',
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
  },
  {
    id: 'aggressive',
    label: 'Aggressive',
    description: 'High risk, high reward. Full leverage available.',
    icon: Zap,
    color: 'from-rose-500 to-pink-600',
    border: 'border-rose-500/30',
    bg: 'bg-rose-500/10',
    text: 'text-rose-400',
  },
]

const ASSET_OPTIONS = [
  'BTC',
  'ETH',
  'SOL',
  'BNB',
  'XRP',
  'ADA',
  'DOGE',
  'AVAX',
  'MATIC',
  'DOT',
  'LINK',
  'UNI',
  'LTC',
  'ATOM',
  'NEAR',
  'APT',
]

const TIER_INFO = {
  free: {
    label: 'Free',
    icon: Star,
    color: 'text-slate-400',
    bg: 'bg-slate-700',
    features: [
      '5 AI signals per week',
      'Crypto signals only',
      'Paper trading terminal',
      'Community forum access',
    ],
  },
  adfree: {
    label: 'Ad-Free',
    icon: Sparkles,
    color: 'text-teal-400',
    bg: 'bg-teal-500/20',
    features: [
      'Everything in Free',
      'Zero ads — forever',
      'Clean trading experience',
      'One-time $1 payment',
    ],
  },
  premium: {
    label: 'Premium',
    icon: Crown,
    color: 'text-amber-400',
    bg: 'bg-amber-500/20',
    features: [
      'Unlimited signals — all markets',
      'Crypto, Forex, Gold, Silver, Oil',
      'Futures, Options, Spreads, Hedging',
      'Telegram live alerts',
      'AI Trade Coach & analysis',
    ],
  },
}

function getInitials(name: string | null, email: string): string {
  if (name)
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  return email.slice(0, 2).toUpperCase()
}

function getAvatarColor(str: string): string {
  const colors = [
    'from-violet-500 to-purple-600',
    'from-teal-500 to-cyan-600',
    'from-rose-500 to-pink-600',
    'from-amber-500 to-orange-600',
    'from-blue-500 to-indigo-600',
  ]
  let hash = 0
  for (let i = 0; i < str.length; i++)
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  return colors[Math.abs(hash) % colors.length]
}

export function UserProfile({
  userEmail,
  onTelegramConfigured,
}: {
  userEmail: string
  onTelegramConfigured?: () => void
}) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const [displayName, setDisplayName] = useState('')
  const [telegramChatId, setTelegramChatId] = useState('')
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [preferredAssets, setPreferredAssets] = useState<string[]>([])
  const [riskTolerance, setRiskTolerance] = useState<
    'conservative' | 'moderate' | 'aggressive' | null
  >(null)

  const loadProfile = useCallback(async () => {
    try {
      const { profile: data } = await getUserProfileFn()
      if (data) {
        setProfile(data)
        setDisplayName(data.displayName ?? '')
        setTelegramChatId(data.telegramChatId ?? '')
        setNotificationsEnabled(data.notificationsEnabled)
        setPreferredAssets(data.preferredAssets ?? [])
        setRiskTolerance(
          (data.riskTolerance as 'conservative' | 'moderate' | 'aggressive') ??
            null,
        )
      }
    } catch (err) {
      console.error('Failed to load profile:', err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadProfile()
  }, [loadProfile])

  const toggleAsset = (asset: string) => {
    setPreferredAssets((prev) =>
      prev.includes(asset) ? prev.filter((a) => a !== asset) : [...prev, asset],
    )
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const hadTelegram = !!profile?.telegramChatId
      const { profile: updated } = await upsertUserProfileFn({
        data: {
          displayName: displayName || null,
          telegramChatId: telegramChatId || null,
          notificationsEnabled,
          preferredAssets: preferredAssets.length > 0 ? preferredAssets : null,
          riskTolerance: riskTolerance ?? null,
        },
      })
      setProfile(updated)
      setSaved(true)
      toast.success('Profile saved successfully')
      setTimeout(() => setSaved(false), 3000)

      // Notify dashboard that Telegram was just configured
      if (!hadTelegram && telegramChatId.trim()) {
        onTelegramConfigured?.()
      }
    } catch (err) {
      toast.error('Failed to save profile')
      console.error(err)
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  // Normalize tier key — handle old values gracefully
  const rawTier = profile?.subscriptionTier ?? 'free'
  const tierKey = (
    rawTier === 'pro' ? 'adfree' : rawTier === 'elite' ? 'premium' : rawTier
  ) as keyof typeof TIER_INFO
  const tier = TIER_INFO[tierKey] ?? TIER_INFO.free
  const avatarGradient = getAvatarColor(userEmail)
  const initials = getInitials(
    (displayName || profile?.displayName) ?? null,
    userEmail,
  )

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Profile Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 rounded-2xl bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-cyan-500/5" />
        <div className="relative flex items-center gap-5">
          <div
            className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${avatarGradient} flex items-center justify-center text-2xl font-bold text-white flex-shrink-0 shadow-2xl`}
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-xl font-bold text-white truncate">
                {displayName || profile?.displayName || 'Anonymous Trader'}
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${tier.bg} ${tier.color}`}
              >
                <tier.icon className="w-3 h-3" />
                {tier.label}
              </span>
            </div>
            <p className="text-slate-400 text-sm mt-1">{userEmail}</p>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              {riskTolerance && (
                <Badge
                  variant="outline"
                  className={`text-xs ${RISK_PROFILES.find((r) => r.id === riskTolerance)?.border ?? ''} ${RISK_PROFILES.find((r) => r.id === riskTolerance)?.text ?? ''}`}
                >
                  {riskTolerance} risk
                </Badge>
              )}
              {preferredAssets.length > 0 && (
                <span className="text-xs text-slate-400">
                  {preferredAssets.length} preferred assets
                </span>
              )}
              {telegramChatId && (
                <span className="text-xs text-blue-400 flex items-center gap-1">
                  <MessageCircle className="w-3 h-3" />
                  Telegram connected
                </span>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Settings Grid */}
      <div className="grid gap-5">
        {/* Basic Info */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-5 rounded-2xl bg-slate-800/40 border border-slate-700/50"
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center">
              <User className="w-4 h-4 text-violet-400" />
            </div>
            <h3 className="font-semibold text-white">Basic Information</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-slate-400 mb-2 block">
                Display Name
              </label>
              <Input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="How should we call you?"
                className="bg-slate-900 border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="text-sm text-slate-400 mb-2 block">Email</label>
              <Input
                value={userEmail}
                disabled
                className="bg-slate-900/50 border-slate-700/50 text-slate-500 cursor-not-allowed"
              />
              <p className="text-xs text-slate-500 mt-1">
                Email is managed by your account settings
              </p>
            </div>
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="p-5 rounded-2xl bg-slate-800/40 border border-slate-700/50"
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center">
              <Bell className="w-4 h-4 text-cyan-400" />
            </div>
            <h3 className="font-semibold text-white">
              Notifications &amp; Telegram
            </h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50 border border-slate-700/30">
              <div className="flex items-center gap-3">
                <Bell className="w-4 h-4 text-cyan-400" />
                <div>
                  <p className="text-sm font-medium text-white">
                    Signal Notifications
                  </p>
                  <p className="text-xs text-slate-400">
                    Receive alerts for new signals
                  </p>
                </div>
              </div>
              <Switch
                checked={notificationsEnabled}
                onCheckedChange={setNotificationsEnabled}
              />
            </div>

            <div>
              <label className="text-sm text-slate-400 mb-2 flex items-center gap-2 block">
                <MessageCircle className="w-4 h-4 text-blue-400" />
                Telegram Chat ID
              </label>
              <Input
                value={telegramChatId}
                onChange={(e) => setTelegramChatId(e.target.value)}
                placeholder="e.g. 819380448"
                className="bg-slate-900 border-slate-700 text-white"
              />
              <div className="mt-2 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-blue-300">
                  Get your Chat ID by messaging{' '}
                  <a
                    href="https://t.me/userinfobot"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-blue-200"
                  >
                    @userinfobot
                  </a>{' '}
                  on Telegram. After saving, a "Test Telegram" button appears in
                  the header to verify your connection.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Risk Tolerance */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-5 rounded-2xl bg-slate-800/40 border border-slate-700/50"
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-8 rounded-lg bg-rose-500/20 flex items-center justify-center">
              <Target className="w-4 h-4 text-rose-400" />
            </div>
            <h3 className="font-semibold text-white">Risk Profile</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {RISK_PROFILES.map((rp) => (
              <button
                key={rp.id}
                onClick={() =>
                  setRiskTolerance(
                    rp.id as 'conservative' | 'moderate' | 'aggressive',
                  )
                }
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  riskTolerance === rp.id
                    ? `${rp.border} ${rp.bg} shadow-lg`
                    : 'border-slate-700/50 hover:border-slate-600'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg bg-gradient-to-br ${rp.color} flex items-center justify-center mb-3`}
                >
                  <rp.icon className="w-4 h-4 text-white" />
                </div>
                <p
                  className={`font-semibold text-sm mb-1 ${riskTolerance === rp.id ? rp.text : 'text-white'}`}
                >
                  {rp.label}
                </p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {rp.description}
                </p>
                {riskTolerance === rp.id && (
                  <div className="mt-2 flex items-center gap-1">
                    <CheckCircle className={`w-3.5 h-3.5 ${rp.text}`} />
                    <span className={`text-xs ${rp.text}`}>Selected</span>
                  </div>
                )}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Preferred Assets */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="p-5 rounded-2xl bg-slate-800/40 border border-slate-700/50"
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Preferred Assets</h3>
              <p className="text-xs text-slate-400">
                AI signals will prioritize these assets
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {ASSET_OPTIONS.map((asset) => (
              <button
                key={asset}
                onClick={() => toggleAsset(asset)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${
                  preferredAssets.includes(asset)
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 shadow-sm shadow-emerald-500/20'
                    : 'border-slate-700 text-slate-400 hover:border-emerald-500/30 hover:text-white'
                }`}
              >
                {asset}
                {preferredAssets.includes(asset) && (
                  <CheckCircle className="w-3 h-3 inline-block ml-1.5 text-emerald-400" />
                )}
              </button>
            ))}
          </div>
          {preferredAssets.length > 0 && (
            <p className="mt-3 text-xs text-emerald-400/70">
              {preferredAssets.length} asset
              {preferredAssets.length !== 1 ? 's' : ''} selected
            </p>
          )}
        </motion.div>

        {/* Subscription Tier */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="p-5 rounded-2xl bg-slate-800/40 border border-slate-700/50"
        >
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
                <Crown className="w-4 h-4 text-amber-400" />
              </div>
              <h3 className="font-semibold text-white">Subscription</h3>
            </div>
            {tierKey !== 'premium' && (
              <Link to="/pricing">
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-amber-500 to-orange-500 text-black font-bold text-xs"
                >
                  <ExternalLink className="w-3 h-3 mr-1.5" />
                  Upgrade
                </Button>
              </Link>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(
              Object.entries(TIER_INFO) as [
                keyof typeof TIER_INFO,
                typeof TIER_INFO.free,
              ][]
            ).map(([key, info]) => (
              <div
                key={key}
                className={`p-4 rounded-xl border ${
                  tierKey === key
                    ? 'border-amber-500/40 bg-amber-500/10'
                    : 'border-slate-700/50'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <info.icon className={`w-4 h-4 ${info.color}`} />
                  <span className={`font-semibold text-sm ${info.color}`}>
                    {info.label}
                  </span>
                  {tierKey === key && (
                    <Badge className="ml-auto text-xs bg-amber-500/20 text-amber-300 border-amber-500/30">
                      Current
                    </Badge>
                  )}
                </div>
                <ul className="text-xs text-slate-400 space-y-1">
                  {info.features.map((f) => (
                    <li key={f} className="flex items-start gap-1">
                      <ChevronRight className="w-3 h-3 mt-0.5 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Save Button */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
        className="flex justify-end pb-4"
      >
        <Button
          onClick={() => void handleSave()}
          disabled={isSaving}
          className={`px-8 py-3 text-base font-semibold transition-all ${
            saved
              ? 'bg-emerald-600 hover:bg-emerald-600 text-white'
              : 'bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white shadow-lg shadow-violet-500/20'
          }`}
        >
          {isSaving ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Saving...
            </span>
          ) : saved ? (
            <span className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" /> Saved!
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Save className="w-4 h-4" /> Save Profile
            </span>
          )}
        </Button>
      </motion.div>
    </div>
  )
}
