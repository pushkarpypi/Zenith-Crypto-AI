import { useState, useEffect } from 'react'
import { motion } from 'motion/react'
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Newspaper,
  MessageCircle,
  Hash,
  RefreshCw,
  ExternalLink,
  Gauge,
  Twitter,
  Loader2,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  getSentimentAnalysisFn,
  getTrendingTopicsFn,
} from '@/server/functions/sentiment'

interface NewsArticle {
  title: string
  description: string
  source: string
  url: string
  publishedAt: string
  sentiment: 'positive' | 'negative' | 'neutral'
  sentimentScore: number
}

interface SentimentData {
  overallSentiment: 'bullish' | 'bearish' | 'neutral'
  sentimentScore: number
  positiveCount: number
  negativeCount: number
  neutralCount: number
  articles: NewsArticle[]
  fearGreedIndex: number
  aiSummary: string
  socialSentiment: {
    twitter: number
    reddit: number
    overall: number
  }
}

interface TrendingTopic {
  topic: string
  mentions: number
  sentiment: 'bullish' | 'bearish' | 'neutral'
  change: number
}

function FearGreedGauge({ value }: { value: number }) {
  const getLabel = (v: number) => {
    if (v <= 20) return 'Extreme Fear'
    if (v <= 40) return 'Fear'
    if (v <= 60) return 'Neutral'
    if (v <= 80) return 'Greed'
    return 'Extreme Greed'
  }

  const getColor = (v: number) => {
    if (v <= 20) return '#EF4444'
    if (v <= 40) return '#F97316'
    if (v <= 60) return '#EAB308'
    if (v <= 80) return '#84CC16'
    return '#10B981'
  }

  const rotation = (value / 100) * 180 - 90

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-48 h-24 overflow-hidden">
        {/* Background arc */}
        <div className="absolute inset-0">
          <svg viewBox="0 0 200 100" className="w-full h-full">
            <defs>
              <linearGradient
                id="gaugeGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#EF4444" />
                <stop offset="25%" stopColor="#F97316" />
                <stop offset="50%" stopColor="#EAB308" />
                <stop offset="75%" stopColor="#84CC16" />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>
            </defs>
            <path
              d="M 20 90 A 80 80 0 0 1 180 90"
              fill="none"
              stroke="url(#gaugeGradient)"
              strokeWidth="12"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Needle */}
        <motion.div
          initial={{ rotate: -90 }}
          animate={{ rotate: rotation }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="absolute bottom-0 left-1/2 origin-bottom"
          style={{ width: '4px', height: '70px', marginLeft: '-2px' }}
        >
          <div className="w-full h-full bg-white rounded-full shadow-lg" />
        </motion.div>

        {/* Center dot */}
        <div className="absolute bottom-0 left-1/2 w-4 h-4 -ml-2 -mb-2 bg-white rounded-full shadow-lg" />
      </div>

      <div className="mt-4 text-center">
        <p
          className="text-3xl font-bold text-white"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          {value}
        </p>
        <p className="text-sm font-medium" style={{ color: getColor(value) }}>
          {getLabel(value)}
        </p>
      </div>
    </div>
  )
}

function SentimentBar({
  positive,
  negative,
  neutral,
}: {
  positive: number
  negative: number
  neutral: number
}) {
  const total = positive + negative + neutral
  const positivePercent = total > 0 ? (positive / total) * 100 : 33
  const negativePercent = total > 0 ? (negative / total) * 100 : 33
  const neutralPercent = total > 0 ? (neutral / total) * 100 : 34

  return (
    <div className="space-y-2">
      <div className="flex h-3 rounded-full overflow-hidden bg-slate-700">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${positivePercent}%` }}
          transition={{ duration: 0.8 }}
          className="bg-teal-500"
        />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${neutralPercent}%` }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="bg-slate-500"
        />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${negativePercent}%` }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="bg-red-500"
        />
      </div>
      <div className="flex justify-between text-xs">
        <span className="text-teal-400">{positive} Bullish</span>
        <span className="text-slate-400">{neutral} Neutral</span>
        <span className="text-red-400">{negative} Bearish</span>
      </div>
    </div>
  )
}

function NewsCard({ article }: { article: NewsArticle }) {
  const getSentimentIcon = () => {
    if (article.sentiment === 'positive')
      return <TrendingUp className="w-4 h-4 text-teal-400" />
    if (article.sentiment === 'negative')
      return <TrendingDown className="w-4 h-4 text-red-400" />
    return <Minus className="w-4 h-4 text-slate-400" />
  }

  const timeAgo = (date: string) => {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
    return `${Math.floor(seconds / 86400)}d ago`
  }

  return (
    <motion.a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="block p-4 rounded-xl bg-slate-700/30 hover:bg-slate-700/50 transition-colors group"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-white line-clamp-2 group-hover:text-teal-400 transition-colors">
            {article.title}
          </h4>
          <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
            <span>{article.source}</span>
            <span>•</span>
            <span>{timeAgo(article.publishedAt)}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {getSentimentIcon()}
          <ExternalLink className="w-3 h-3 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>
    </motion.a>
  )
}

function TrendingTopicCard({ topic }: { topic: TrendingTopic }) {
  const getSentimentColor = () => {
    if (topic.sentiment === 'bullish') return 'text-teal-400'
    if (topic.sentiment === 'bearish') return 'text-red-400'
    return 'text-slate-400'
  }

  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-slate-700/30">
      <div className="flex items-center gap-3">
        <Hash className="w-4 h-4 text-slate-500" />
        <div>
          <p className="text-sm font-medium text-white">{topic.topic}</p>
          <p className="text-xs text-slate-500">
            {topic.mentions.toLocaleString()} mentions
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className={`text-sm font-medium ${getSentimentColor()}`}>
          {topic.sentiment}
        </p>
        <p
          className={`text-xs ${topic.change >= 0 ? 'text-teal-400' : 'text-red-400'}`}
        >
          {topic.change >= 0 ? '+' : ''}
          {topic.change}%
        </p>
      </div>
    </div>
  )
}

export function SentimentDashboard() {
  const [sentimentData, setSentimentData] = useState<SentimentData | null>(null)
  const [trendingTopics, setTrendingTopics] = useState<TrendingTopic[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const [sentimentResult, trendingResult] = await Promise.all([
        getSentimentAnalysisFn({ data: {} }),
        getTrendingTopicsFn(),
      ])

      setSentimentData(sentimentResult.analysis)
      setTrendingTopics(trendingResult.topics)
      setLastUpdate(new Date())
    } catch (error) {
      console.error('Failed to fetch sentiment data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void fetchData()

    // Refresh every 5 minutes
    const interval = setInterval(
      () => {
        void fetchData()
      },
      5 * 60 * 1000,
    )
    return () => clearInterval(interval)
  }, [])

  if (isLoading && !sentimentData) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-teal-400 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500">
            <Gauge className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2
              className="text-xl font-bold text-white"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Market Sentiment
            </h2>
            <p className="text-sm text-slate-400">
              {lastUpdate
                ? `Updated ${lastUpdate.toLocaleTimeString()}`
                : 'Loading...'}
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={fetchData}
          disabled={isLoading}
          className="border-slate-700 text-slate-300"
        >
          <RefreshCw
            className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`}
          />
          Refresh
        </Button>
      </div>

      {/* Grok AI Summary Banner */}
      {sentimentData?.aiSummary && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-gradient-to-r from-violet-500/10 to-blue-500/10 border border-violet-500/20"
        >
          <div className="flex items-start gap-3">
            <div className="p-1.5 rounded-lg bg-violet-500/20 flex-shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4 text-violet-400" />
            </div>
            <div>
              <p className="text-xs font-medium text-violet-400 mb-1">
                Grok AI Market Summary
              </p>
              <p className="text-sm text-slate-300 leading-relaxed">
                {sentimentData.aiSummary}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {sentimentData && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Fear & Greed Index */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700/50"
          >
            <h3 className="text-sm font-medium text-slate-400 mb-4 text-center">
              Fear & Greed Index
            </h3>
            <FearGreedGauge value={sentimentData.fearGreedIndex} />
          </motion.div>

          {/* Social Sentiment */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700/50"
          >
            <h3 className="text-sm font-medium text-slate-400 mb-4">
              Social Sentiment
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Twitter className="w-4 h-4 text-blue-400" />
                  <span className="text-sm text-slate-300">Twitter / X</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 rounded-full bg-slate-700 overflow-hidden">
                    <div
                      className="h-full bg-blue-400 rounded-full"
                      style={{
                        width: `${sentimentData.socialSentiment.twitter}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm text-white font-medium w-8">
                    {sentimentData.socialSentiment.twitter}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-orange-400" />
                  <span className="text-sm text-slate-300">Reddit</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 rounded-full bg-slate-700 overflow-hidden">
                    <div
                      className="h-full bg-orange-400 rounded-full"
                      style={{
                        width: `${sentimentData.socialSentiment.reddit}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm text-white font-medium w-8">
                    {sentimentData.socialSentiment.reddit}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-700">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">Overall</span>
                  <span
                    className={`text-lg font-bold ${
                      sentimentData.socialSentiment.overall >= 60
                        ? 'text-teal-400'
                        : sentimentData.socialSentiment.overall <= 40
                          ? 'text-red-400'
                          : 'text-amber-400'
                    }`}
                  >
                    {sentimentData.socialSentiment.overall}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* News Sentiment */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700/50"
          >
            <h3 className="text-sm font-medium text-slate-400 mb-4">
              News Sentiment
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-4">
                <div
                  className={`text-center px-4 py-2 rounded-xl ${
                    sentimentData.overallSentiment === 'bullish'
                      ? 'bg-teal-500/20'
                      : sentimentData.overallSentiment === 'bearish'
                        ? 'bg-red-500/20'
                        : 'bg-slate-500/20'
                  }`}
                >
                  {sentimentData.overallSentiment === 'bullish' && (
                    <TrendingUp className="w-8 h-8 text-teal-400 mx-auto" />
                  )}
                  {sentimentData.overallSentiment === 'bearish' && (
                    <TrendingDown className="w-8 h-8 text-red-400 mx-auto" />
                  )}
                  {sentimentData.overallSentiment === 'neutral' && (
                    <Minus className="w-8 h-8 text-slate-400 mx-auto" />
                  )}
                  <p
                    className={`text-sm font-medium mt-1 capitalize ${
                      sentimentData.overallSentiment === 'bullish'
                        ? 'text-teal-400'
                        : sentimentData.overallSentiment === 'bearish'
                          ? 'text-red-400'
                          : 'text-slate-400'
                    }`}
                  >
                    {sentimentData.overallSentiment}
                  </p>
                </div>
                <div className="text-center">
                  <p
                    className="text-3xl font-bold text-white"
                    style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                  >
                    {sentimentData.sentimentScore > 0 ? '+' : ''}
                    {sentimentData.sentimentScore}
                  </p>
                  <p className="text-xs text-slate-500">Sentiment Score</p>
                </div>
              </div>

              <SentimentBar
                positive={sentimentData.positiveCount}
                negative={sentimentData.negativeCount}
                neutral={sentimentData.neutralCount}
              />
            </div>
          </motion.div>
        </div>
      )}

      {/* Trending Topics & News */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trending Topics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700/50"
        >
          <div className="flex items-center gap-2 mb-4">
            <Hash className="w-5 h-5 text-cyan-400" />
            <h3 className="text-lg font-semibold text-white">
              Trending Topics
            </h3>
          </div>
          <div className="space-y-2">
            {trendingTopics.slice(0, 6).map((topic, index) => (
              <TrendingTopicCard key={index} topic={topic} />
            ))}
          </div>
        </motion.div>

        {/* Latest News */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700/50"
        >
          <div className="flex items-center gap-2 mb-4">
            <Newspaper className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-semibold text-white">Latest News</h3>
          </div>
          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
            {sentimentData?.articles.slice(0, 8).map((article, index) => (
              <NewsCard key={index} article={article} />
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
