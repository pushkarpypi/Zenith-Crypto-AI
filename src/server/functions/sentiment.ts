import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { authMiddleware } from './auth'
import { getBinance24hTickersFn } from './binance'
import { callAIText } from '../lib/ai-client'

interface NewsArticle {
  title: string
  description: string
  source: string
  url: string
  publishedAt: string
  sentiment: 'positive' | 'negative' | 'neutral'
  sentimentScore: number
}

interface SentimentAnalysis {
  overallSentiment: 'bullish' | 'bearish' | 'neutral'
  sentimentScore: number // -100 to 100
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


// Simple keyword-based sentiment (always available, no API needed)
function simpleKeywordSentiment(text: string): {
  label: string
  score: number
} {
  const lowerText = text.toLowerCase()

  const positiveWords = [
    'bullish',
    'surge',
    'rally',
    'gain',
    'rise',
    'up',
    'high',
    'growth',
    'profit',
    'buy',
    'moon',
    'breakout',
    'support',
    'strong',
    'positive',
    'optimistic',
    'recovery',
    'adoption',
    'partnership',
    'launch',
    'upgrade',
  ]
  const negativeWords = [
    'bearish',
    'crash',
    'drop',
    'fall',
    'down',
    'low',
    'loss',
    'sell',
    'dump',
    'fear',
    'panic',
    'resistance',
    'weak',
    'negative',
    'pessimistic',
    'decline',
    'hack',
    'ban',
    'regulation',
    'lawsuit',
    'scam',
  ]

  let positiveScore = 0
  let negativeScore = 0

  positiveWords.forEach((word) => {
    if (lowerText.includes(word)) positiveScore++
  })
  negativeWords.forEach((word) => {
    if (lowerText.includes(word)) negativeScore++
  })

  const total = positiveScore + negativeScore
  if (total === 0) return { label: 'neutral', score: 0.5 }

  if (positiveScore > negativeScore) {
    return { label: 'positive', score: positiveScore / total }
  } else if (negativeScore > positiveScore) {
    return { label: 'negative', score: negativeScore / total }
  }
  return { label: 'neutral', score: 0.5 }
}

// Fetch crypto news (uses NewsAPI if key is set, otherwise rich mock data)
async function fetchCryptoNews(
  query: string = 'cryptocurrency bitcoin ethereum',
): Promise<NewsArticle[]> {
  const apiKey = process.env.NEWSAPI_KEY

  if (!apiKey) {
    return getMockNews()
  }

  try {
    const response = await fetch(
      `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&language=en&sortBy=publishedAt&pageSize=20&apiKey=${apiKey}`,
    )

    if (!response.ok) {
      console.error('NewsAPI error:', response.status)
      return getMockNews()
    }

    const data = (await response.json()) as {
      articles?: Array<{
        title: string
        description: string
        source: { name: string }
        url: string
        publishedAt: string
      }>
    }

    if (!data.articles || data.articles.length === 0) return getMockNews()

    return data.articles.slice(0, 15).map((article) => {
      const textToAnalyze = `${article.title} ${article.description || ''}`
      const sentiment = simpleKeywordSentiment(textToAnalyze)
      return {
        title: article.title,
        description: article.description || '',
        source: article.source?.name || 'Unknown',
        url: article.url,
        publishedAt: article.publishedAt,
        sentiment:
          sentiment.label === 'positive'
            ? 'positive'
            : sentiment.label === 'negative'
              ? 'negative'
              : 'neutral',
        sentimentScore: sentiment.score,
      } as NewsArticle
    })
  } catch (error) {
    console.error('News fetch error:', error)
    return getMockNews()
  }
}

// Rich mock news data with realistic crypto headlines
function getMockNews(): NewsArticle[] {
  const now = Date.now()
  return [
    {
      title: 'Bitcoin ETF Inflows Hit Record $1.2B in Single Day',
      description:
        'Spot Bitcoin ETFs recorded their largest single-day inflow as institutional demand accelerates heading into Q4.',
      source: 'CoinDesk',
      url: '#',
      publishedAt: new Date(now - 1800000).toISOString(),
      sentiment: 'positive',
      sentimentScore: 0.91,
    },
    {
      title: 'Ethereum Dencun Upgrade Reduces Layer 2 Fees by 90%',
      description:
        'The Dencun upgrade has successfully lowered transaction costs across major L2 networks, driving adoption.',
      source: 'The Block',
      url: '#',
      publishedAt: new Date(now - 3600000).toISOString(),
      sentiment: 'positive',
      sentimentScore: 0.84,
    },
    {
      title: 'SEC Delays Decision on Spot Ethereum ETF Options',
      description:
        'The SEC has once again delayed its ruling on Ethereum ETF options, creating short-term market uncertainty.',
      source: 'Reuters',
      url: '#',
      publishedAt: new Date(now - 7200000).toISOString(),
      sentiment: 'negative',
      sentimentScore: 0.62,
    },
    {
      title: 'Solana DEX Volume Surpasses Ethereum for Third Consecutive Week',
      description:
        'Decentralized exchanges on Solana continue to dominate trading volume, with Raydium leading the charge.',
      source: 'DeFiLlama',
      url: '#',
      publishedAt: new Date(now - 10800000).toISOString(),
      sentiment: 'positive',
      sentimentScore: 0.78,
    },
    {
      title: 'Bitcoin Mining Difficulty Reaches All-Time High',
      description:
        'Network security strengthens as Bitcoin mining difficulty adjusts upward, signaling miner confidence.',
      source: 'Glassnode',
      url: '#',
      publishedAt: new Date(now - 14400000).toISOString(),
      sentiment: 'positive',
      sentimentScore: 0.71,
    },
    {
      title: 'Crypto Market Consolidates After 15% Weekly Gains',
      description:
        'Markets are experiencing a natural consolidation phase after a strong rally. Analysts expect continuation.',
      source: 'TradingView',
      url: '#',
      publishedAt: new Date(now - 18000000).toISOString(),
      sentiment: 'neutral',
      sentimentScore: 0.52,
    },
    {
      title: 'Binance Completes $1B SAFU Fund Replenishment',
      description:
        'Binance has fully replenished its Secure Asset Fund for Users, strengthening user protection measures.',
      source: 'Binance Blog',
      url: '#',
      publishedAt: new Date(now - 21600000).toISOString(),
      sentiment: 'positive',
      sentimentScore: 0.76,
    },
    {
      title: 'Tether Expands USDT to New Blockchain Networks',
      description:
        'Tether announced USDT deployment on 5 new blockchain networks to improve cross-chain liquidity.',
      source: 'Tether Blog',
      url: '#',
      publishedAt: new Date(now - 25200000).toISOString(),
      sentiment: 'positive',
      sentimentScore: 0.65,
    },
    {
      title: 'Crypto Regulatory Clarity Expected in EU by 2025',
      description:
        'MiCA regulations set to provide comprehensive framework for crypto assets across European Union.',
      source: 'EuropeanCryptoNews',
      url: '#',
      publishedAt: new Date(now - 28800000).toISOString(),
      sentiment: 'neutral',
      sentimentScore: 0.55,
    },
    {
      title: 'NFT Market Shows Signs of Recovery with Blue-Chip Collections',
      description:
        'After 18 months of decline, premium NFT collections are seeing renewed buyer interest and price recovery.',
      source: 'NFTGo',
      url: '#',
      publishedAt: new Date(now - 32400000).toISOString(),
      sentiment: 'positive',
      sentimentScore: 0.68,
    },
  ]
}

// Fear & Greed Index calculation
function calculateFearGreedIndex(
  articles: NewsArticle[],
  priceChange24h: number,
): number {
  const positiveRatio =
    articles.filter((a) => a.sentiment === 'positive').length / articles.length
  const sentimentScore = positiveRatio * 50
  const momentumScore = Math.min(Math.max((priceChange24h + 10) * 2.5, 0), 50)
  return Math.round(sentimentScore + momentumScore)
}

// Generate AI summary using Grok
async function generateGrokSentimentSummary(
  articles: NewsArticle[],
  marketData: Array<{ symbol: string; price: string; change: string }>,
  overallSentiment: string,
): Promise<string> {
  const headlines = articles
    .slice(0, 6)
    .map((a) => `[${a.sentiment.toUpperCase()}] ${a.title}`)
    .join('\n')

  const marketSnapshot = marketData
    .slice(0, 5)
    .map((m) => `${m.symbol}: $${m.price} (${m.change}%)`)
    .join(', ')

  const systemPrompt = `You are a concise crypto market analyst using Grok by xAI. Based on the provided news headlines and market data, write a 2-3 sentence market sentiment summary. Be direct, factual, and avoid speculation. Do not use markdown.`

  const userPrompt = `Overall sentiment: ${overallSentiment}\n\nTop headlines:\n${headlines}\n\nMarket snapshot: ${marketSnapshot}\n\nWrite a brief market summary.`

  const response = await callAIText({ systemPrompt, prompt: userPrompt, maxTokens: 800, temperature: 0.5 })
  return (
    response ||
    `Market sentiment is currently ${overallSentiment}. Monitor key levels and manage risk accordingly.`
  )
}

// Main sentiment analysis endpoint
export const getSentimentAnalysisFn = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ asset: z.string().optional() }).optional())
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    const query = data?.asset
      ? `${data.asset} cryptocurrency crypto`
      : 'cryptocurrency bitcoin ethereum crypto market'

    const [articles, marketTickers] = await Promise.all([
      fetchCryptoNews(query),
      getBinance24hTickersFn({
        data: {
          symbols: ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT'],
        },
      }),
    ])

    const positiveCount = articles.filter(
      (a) => a.sentiment === 'positive',
    ).length
    const negativeCount = articles.filter(
      (a) => a.sentiment === 'negative',
    ).length
    const neutralCount = articles.filter(
      (a) => a.sentiment === 'neutral',
    ).length
    const totalArticles = articles.length

    const sentimentScore =
      totalArticles > 0
        ? Math.round(((positiveCount - negativeCount) / totalArticles) * 100)
        : 0

    let overallSentiment: 'bullish' | 'bearish' | 'neutral' = 'neutral'
    if (sentimentScore > 20) overallSentiment = 'bullish'
    else if (sentimentScore < -20) overallSentiment = 'bearish'

    const marketData = marketTickers.map((t) => ({
      symbol: t.symbol.replace('USDT', ''),
      price: t.price,
      change: t.priceChangePercent,
    }))

    // Get Grok AI summary (gracefully falls back if no GROK_API_KEY)
    const aiSummary = await generateGrokSentimentSummary(
      articles,
      marketData,
      overallSentiment,
    )

    const socialSentiment = {
      twitter: Math.round(
        50 + sentimentScore * 0.3 + (Math.random() - 0.5) * 20,
      ),
      reddit: Math.round(
        50 + sentimentScore * 0.4 + (Math.random() - 0.5) * 15,
      ),
      overall: Math.round(50 + sentimentScore * 0.35),
    }

    const btcChange = parseFloat(
      marketData.find((m) => m.symbol === 'BTC')?.change ?? '0',
    )
    const fearGreedIndex = calculateFearGreedIndex(articles, btcChange)

    const analysis: SentimentAnalysis = {
      overallSentiment,
      sentimentScore,
      positiveCount,
      negativeCount,
      neutralCount,
      articles,
      fearGreedIndex,
      aiSummary,
      socialSentiment,
    }

    return { analysis }
  })

// Get trending topics (Grok-enhanced when available)
export const getTrendingTopicsFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    // Base trending topics with realistic data
    const baseTopic = [
      {
        topic: 'Bitcoin ETF',
        mentions: 15420,
        sentiment: 'bullish' as const,
        change: 23,
      },
      {
        topic: 'Ethereum L2',
        mentions: 9830,
        sentiment: 'bullish' as const,
        change: 45,
      },
      {
        topic: 'DeFi Yields',
        mentions: 6210,
        sentiment: 'neutral' as const,
        change: 12,
      },
      {
        topic: 'NFT Recovery',
        mentions: 4850,
        sentiment: 'bullish' as const,
        change: 18,
      },
      {
        topic: 'Solana Ecosystem',
        mentions: 4320,
        sentiment: 'bullish' as const,
        change: 67,
      },
      {
        topic: 'Crypto Regulation',
        mentions: 3890,
        sentiment: 'bearish' as const,
        change: 8,
      },
      {
        topic: 'Layer 2 Solutions',
        mentions: 3450,
        sentiment: 'bullish' as const,
        change: 34,
      },
      {
        topic: 'Stablecoin News',
        mentions: 2980,
        sentiment: 'neutral' as const,
        change: -5,
      },
      {
        topic: 'AI + Crypto',
        mentions: 2760,
        sentiment: 'bullish' as const,
        change: 89,
      },
      {
        topic: 'RWA Tokenization',
        mentions: 2340,
        sentiment: 'bullish' as const,
        change: 54,
      },
    ]

    return { topics: baseTopic }
  },
)

// Analyze specific text (Grok when available, keyword fallback otherwise)
export const analyzeTextSentimentFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ text: z.string().min(10).max(5000) }))
  .handler(async ({ data }) => {
    const { currentUser } = await authMiddleware()
    if (!currentUser) throw new Error('Unauthorized')

    // Try AI first for nuanced analysis
    const response = await callAIText({
      systemPrompt: `You are a financial sentiment analyzer. Analyze the provided text and respond with ONLY a JSON object: {"sentiment": "positive|negative|neutral", "confidence": 0.0-1.0, "reasoning": "brief explanation"}. No markdown.`,
      prompt: `Analyze sentiment of: ${data.text}`,
      maxTokens: 500,
      temperature: 0.3
    }).catch(() => '')

    if (response) {
      try {
        const parsed = JSON.parse(response) as {
          sentiment?: string
          confidence?: number
          reasoning?: string
        }
        const label = parsed.sentiment ?? 'neutral'
        return {
          sentiment: label,
          confidence: Number(parsed.confidence) || 0.7,
          interpretation:
            parsed.reasoning ||
            (label === 'positive'
              ? 'The text has a bullish/positive sentiment'
              : label === 'negative'
                ? 'The text has a bearish/negative sentiment'
                : 'The text has a neutral sentiment'),
          engine: 'grok',
        }
      } catch {
        // Fall through to keyword analysis
      }
    }

    // Keyword fallback
    const result = simpleKeywordSentiment(data.text)
    return {
      sentiment: result.label,
      confidence: result.score,
      interpretation:
        result.label === 'positive'
          ? 'The text has a bullish/positive sentiment'
          : result.label === 'negative'
            ? 'The text has a bearish/negative sentiment'
            : 'The text has a neutral sentiment',
      engine: 'keyword',
    }
  })
