import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { motion } from 'motion/react'
import {
  LayoutDashboard,
  Plus,
  List,
  RefreshCw,
  User,
  LogOut,
  Brain,
  Gauge,
  History,
  Send,
  Loader2,
  Eye,
  Settings,
  Newspaper,
  Trophy,
  Users,
  Rocket,
  Crown,
  Globe,
  BarChart3,
} from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  SignalForm,
  SignalsList,
  SignalHistory,
  StatsCards,
  WinLossBar,
  LivePrices,
  AISignalGenerator,
  UniversalSignalGenerator,
  SentimentDashboard,
  ProTradingTerminal,
  Watchlist,
  UserProfile,
  DailyBriefing,
  StreakTracker,
  CommunityForum,
} from '@/components/dashboard'
import { getUserSignalsFn, getSignalStatsFn } from '@/server/functions/signals'
import { testTelegramConnectionFn } from '@/server/functions/telegram'
import { getCurrentUser, signOutFn } from '@/server/functions/auth'
import {
  getSubscriptionStatusFn,
  verifyAndSyncSubscriptionFn,
} from '@/server/functions/revenuecat'
import { getUserProfileFn } from '@/server/functions/user-profile'
import { AdBanner } from '@/components/shared/AdBanner'
import { toast } from 'sonner'
import type { Signals } from '@/server/lib/db.types'
import { StrategyPerformance } from '@/components/dashboard/StrategyPerformance'

export const Route = createFileRoute('/_protected/dashboard')({
  component: DashboardPage,
  loader: async () => {
    const [user, signalsData, stats, subStatus, profile] = await Promise.all([
      getCurrentUser(),
      getUserSignalsFn(),
      getSignalStatsFn(),
      getSubscriptionStatusFn().catch(() => ({ tier: 'free', userId: '' })),
      getUserProfileFn().catch(() => null),
    ])
    return {
      user,
      signals: signalsData.signals,
      stats,
      subscriptionTier: subStatus.tier as string,
      hasTelegramConfigured: !!profile?.profile?.telegramChatId,
    }
  },
})

function DashboardPage() {
  const {
    user,
    signals: initialSignals,
    stats: initialStats,
    subscriptionTier: initialTier,
    hasTelegramConfigured: initialTelegramConfigured,
  } = Route.useLoaderData()
  const [signals, setSignals] = useState<Signals[]>(initialSignals)
  const [stats, setStats] = useState(initialStats)
  const [subscriptionTier, setSubscriptionTier] = useState(initialTier)
  const [hasTelegramConfigured, setHasTelegramConfigured] = useState(
    initialTelegramConfigured,
  )
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [activeTab, setActiveTab] = useState('briefing')
  const [isTesting, setIsTesting] = useState(false)

  const isFree = subscriptionTier === 'free'
  const isPremium = subscriptionTier === 'premium'

  // Handle return from RevenueCat checkout
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('payment') === 'success') {
      const url = new URL(window.location.href)
      url.searchParams.delete('payment')
      window.history.replaceState({}, '', url.toString())

      toast.loading('Activating your subscription...', { id: 'payment-sync' })
      verifyAndSyncSubscriptionFn({ data: { tier: 'premium' } })
        .then((result) => {
          setSubscriptionTier(result.tier)
          toast.success(
            `🎉 ${result.tier.charAt(0).toUpperCase() + result.tier.slice(1)} plan activated! Welcome to the full experience.`,
            { id: 'payment-sync', duration: 6000 },
          )
        })
        .catch(() => {
          toast.error(
            'Could not verify payment automatically. Contact support if your plan has not updated.',
            { id: 'payment-sync' },
          )
        })
    }
  }, [])

  const refreshData = async () => {
    setIsRefreshing(true)
    try {
      const [signalsData, statsData] = await Promise.all([
        getUserSignalsFn(),
        getSignalStatsFn(),
      ])
      setSignals(signalsData.signals)
      setStats(statsData)
    } catch (error) {
      console.error('Failed to refresh data:', error)
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleSignOut = async () => {
    await signOutFn()
    window.location.href = '/'
  }

  const testTelegram = async () => {
    setIsTesting(true)
    try {
      await testTelegramConnectionFn({ data: {} })
      toast.success('Telegram test message sent! Check your chat.')
    } catch (error) {
      console.error('Telegram test failed:', error)
      toast.error(
        'Failed to send Telegram test. Check your bot token and chat ID in Profile → Settings.',
      )
    } finally {
      setIsTesting(false)
    }
  }

  const displayName = user?.email?.split('@')[0] || 'Trader'

  return (
    <div className="min-h-screen bg-[#0A0F1C]">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0A0F1C]/80 backdrop-blur-xl border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center">
                <span className="text-black font-bold text-lg">Z</span>
              </div>
              <span className="text-xl font-bold text-white hidden sm:block">
                Zenith Crypto AI
              </span>
            </Link>

            <div className="flex items-center gap-3">
              {hasTelegramConfigured && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={testTelegram}
                  disabled={isTesting}
                  className="border-blue-500/50 text-blue-400 hover:bg-blue-500/10 hidden sm:flex"
                >
                  {isTesting ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4 mr-2" />
                  )}
                  Test Telegram
                </Button>
              )}

              {isFree && (
                <Link to="/pricing">
                  <Button
                    size="sm"
                    className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-bold hidden sm:flex"
                  >
                    <Crown className="w-3.5 h-3.5 mr-1.5" />
                    Upgrade
                  </Button>
                </Link>
              )}

              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/50 border border-slate-700/50">
                <User className="w-4 h-4 text-slate-400" />
                <span className="text-sm text-slate-300 hidden sm:block">
                  {user?.email}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                className="text-slate-400 hover:text-white"
              >
                <LogOut className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Sign Out</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {isFree && (
        <div className="max-w-5xl mx-auto px-4 pt-4">
          <AdBanner slot="4567890123" format="horizontal" />
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500">
                <LayoutDashboard className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-white">
                  Signal Dashboard
                </h1>
                <p className="text-slate-400">
                  Manage and track your trading signals
                  {subscriptionTier !== 'free' && (
                    <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-teal-500/20 text-teal-400 border border-teal-500/30 capitalize">
                      {subscriptionTier}
                    </span>
                  )}
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              onClick={refreshData}
              disabled={isRefreshing}
              className="border-slate-700 text-slate-300 hover:bg-slate-800"
            >
              <RefreshCw
                className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`}
              />
              Refresh
            </Button>
          </div>
        </motion.div>

        <div className="mb-8">
          <StatsCards stats={stats} />
        </div>

        <div className="mb-8">
          <WinLossBar wins={stats.wins} losses={stats.losses} />
        </div>

        {isFree && (
          <div className="mb-8">
            <AdBanner slot="3456789012" format="horizontal" />
          </div>
        )}

        <div className="mb-8">
          <LivePrices />
        </div>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="bg-slate-800/50 border border-slate-700/50 p-1 flex-wrap h-auto gap-1">
            <TabsTrigger
              value="briefing"
              className="data-[state=active]:bg-amber-500 data-[state=active]:text-black"
            >
              <Newspaper className="w-4 h-4 mr-2" />
              Daily Briefing
            </TabsTrigger>
            <TabsTrigger
              value="signals"
              className="data-[state=active]:bg-teal-500 data-[state=active]:text-black"
            >
              <List className="w-4 h-4 mr-2" />
              My Signals ({signals.length})
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="data-[state=active]:bg-cyan-500 data-[state=active]:text-black"
            >
              <History className="w-4 h-4 mr-2" />
              History
            </TabsTrigger>
            <TabsTrigger
              value="performance"
              className="data-[state=active]:bg-emerald-500 data-[state=active]:text-black"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Strategy Performance
            </TabsTrigger>
            <TabsTrigger
              value="create"
              className="data-[state=active]:bg-teal-500 data-[state=active]:text-black"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Signal
            </TabsTrigger>
            <TabsTrigger
              value="ai"
              className="data-[state=active]:bg-purple-500 data-[state=active]:text-white"
            >
              <Brain className="w-4 h-4 mr-2" />
              AI Generator
            </TabsTrigger>
            <TabsTrigger
              value="universal"
              className="data-[state=active]:bg-amber-500 data-[state=active]:text-black"
            >
              <Globe className="w-4 h-4 mr-2" />
              All Markets
              {!isPremium && (
                <Crown className="w-3 h-3 ml-1.5 text-amber-400" />
              )}
            </TabsTrigger>
            <TabsTrigger
              value="sentiment"
              className="data-[state=active]:bg-amber-500 data-[state=active]:text-black"
            >
              <Gauge className="w-4 h-4 mr-2" />
              Sentiment
            </TabsTrigger>
            <TabsTrigger
              value="watchlist"
              className="data-[state=active]:bg-violet-500 data-[state=active]:text-white"
            >
              <Eye className="w-4 h-4 mr-2" />
              Watchlist
            </TabsTrigger>
            <TabsTrigger
              value="paper"
              className="data-[state=active]:bg-emerald-500 data-[state=active]:text-black"
            >
              <Rocket className="w-4 h-4 mr-2" />
              Pro Trading
            </TabsTrigger>
            <TabsTrigger
              value="community"
              className="data-[state=active]:bg-pink-500 data-[state=active]:text-white"
            >
              <Users className="w-4 h-4 mr-2" />
              Community
            </TabsTrigger>
            <TabsTrigger
              value="achievements"
              className="data-[state=active]:bg-amber-500 data-[state=active]:text-black"
            >
              <Trophy className="w-4 h-4 mr-2" />
              Achievements
            </TabsTrigger>
            <TabsTrigger
              value="profile"
              className="data-[state=active]:bg-slate-300 data-[state=active]:text-black"
            >
              <Settings className="w-4 h-4 mr-2" />
              Profile
            </TabsTrigger>
          </TabsList>

          <TabsContent value="briefing" className="mt-6">
            <DailyBriefing userName={displayName} />
          </TabsContent>

          <TabsContent value="signals" className="mt-6">
            <SignalsList
              signals={signals}
              onRefresh={refreshData}
              isLoading={isRefreshing}
            />
          </TabsContent>

          <TabsContent value="history" className="mt-6">
            <SignalHistory signals={signals} />
          </TabsContent>

          <TabsContent value="performance" className="mt-6">
            <StrategyPerformance signals={signals} />
          </TabsContent>

          <TabsContent value="create" className="mt-6">
            <SignalForm
              onSuccess={() => {
                void refreshData()
                setActiveTab('signals')
              }}
            />
          </TabsContent>

          <TabsContent value="ai" className="mt-6">
            <AISignalGenerator
              onSignalCreated={() => {
                void refreshData()
                setActiveTab('signals')
              }}
            />
          </TabsContent>

          <TabsContent value="universal" className="mt-6">
            {!isPremium && (
              <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 flex items-start gap-4">
                <Crown className="w-6 h-6 text-amber-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-amber-300 font-semibold">
                    Premium: Unlimited Signals — Crypto, Forex, Gold, Silver,
                    Oil &amp; More
                  </p>
                  <p className="text-sm text-slate-400 mt-1">
                    Upgrade to Premium for unlimited signals across all markets:
                    crypto, forex, currency pairs, gold, silver, oil,
                    commodities, indices, and more. Publish directly to site or
                    via Telegram.
                  </p>
                </div>
                <Link to="/pricing">
                  <Button
                    size="sm"
                    className="bg-gradient-to-r from-amber-500 to-orange-500 text-black font-bold flex-shrink-0"
                  >
                    Upgrade — $10
                  </Button>
                </Link>
              </div>
            )}
            <UniversalSignalGenerator
              onSignalCreated={() => {
                void refreshData()
                setActiveTab('signals')
              }}
              isPremium={isPremium}
            />
          </TabsContent>

          <TabsContent value="sentiment" className="mt-6">
            <SentimentDashboard />
          </TabsContent>

          <TabsContent value="watchlist" className="mt-6">
            <Watchlist />
          </TabsContent>

          <TabsContent value="paper" className="mt-6">
            <ProTradingTerminal />
          </TabsContent>

          <TabsContent value="community" className="mt-6">
            <CommunityForum userName={displayName} />
          </TabsContent>

          <TabsContent value="achievements" className="mt-6">
            <StreakTracker signals={signals} stats={stats} />
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <UserProfile
              userEmail={user?.email ?? ''}
              onTelegramConfigured={() => setHasTelegramConfigured(true)}
            />
          </TabsContent>
        </Tabs>

        {isFree && (
          <div className="mt-10">
            <AdBanner slot="2345678901" format="horizontal" />
            <p className="text-center text-xs text-slate-600 mt-2">
              Remove ads with{' '}
              <Link to="/pricing" className="text-teal-400 hover:underline">
                Ad-Free for just $1
              </Link>
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
