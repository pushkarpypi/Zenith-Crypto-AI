import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  ChevronDown,
  HelpCircle,
  MessageCircle,
  Shield,
  TrendingUp,
  Zap,
  Lock,
  Bot,
  Bell,
} from 'lucide-react'

const categories = [
  {
    id: 'getting-started',
    icon: Zap,
    label: 'Getting Started',
    color: 'text-teal-400',
    bg: 'bg-teal-500/10 border-teal-500/20',
    faqs: [
      {
        q: 'What is Zenith Cryptos?',
        a: 'Zenith Cryptos is a professional-grade trading signal platform powered by AI (Gemini 2.0 Flash + Grok xAI). We provide real-time buy/sell signals for crypto futures, options, spot, and advanced strategies like bull spreads, bear spreads, and hedging — all with verified performance tracking.',
      },
      {
        q: 'Do I need trading experience to use Zenith Cryptos?',
        a: 'No. Our platform is designed for all experience levels. Beginners can start with the Paper Trading Terminal using $10,000 virtual funds to practice with real market prices. Experienced traders will appreciate the advanced signal types, technical indicator breakdowns, and AI analysis.',
      },
      {
        q: 'How do I get started?',
        a: 'Simply create a free account, head to your Dashboard, and explore the Daily Briefing tab first. Then use the AI Signal Generator to get your first signal, or try the Pro Trading Terminal with virtual funds to practice before risking real capital.',
      },
      {
        q: 'Is there a free plan?',
        a: 'Yes. The core platform including signal creation, AI generator, sentiment analysis, community forum, watchlist, and paper trading are all available. Premium tiers unlock priority signals, higher API rate limits, and exclusive strategy types.',
      },
    ],
  },
  {
    id: 'signals',
    icon: TrendingUp,
    label: 'Trading Signals',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10 border-purple-500/20',
    faqs: [
      {
        q: 'What signal types do you offer?',
        a: 'We cover Crypto Futures (Long/Short), Options (Call/Put), Bull Spreads, Bear Spreads, Hedging strategies, and Spot trading. Each signal includes entry price, stop loss, up to 3 take profit targets, leverage recommendation, and a plain-English rationale.',
      },
      {
        q: 'What is your win rate?',
        a: 'We target 70–80% win rate, which we hold ourselves accountable to publicly. All signals are logged with outcomes. We include losses — nothing is cherry-picked or hidden. The AI selects setups only when multiple indicators (RSI, MACD, EMA, Bollinger Bands, volume) align.',
      },
      {
        q: 'How are signals generated?',
        a: 'Our AI engine fetches live Binance market data (OHLCV + order book depth), calculates RSI, MACD, EMA crossovers, support/resistance levels, and volatility. It then calls Gemini 2.0 Flash with a structured prompt optimized for high-probability signal generation. The result is a fully analyzed, risk-calibrated trade idea.',
      },
      {
        q: 'How quickly are signals delivered?',
        a: 'Signals are generated on-demand from the dashboard. Once created, they can be instantly pushed to your Telegram channel with a single click. Future updates will include scheduled auto-scanning at key market sessions.',
      },
      {
        q: 'What timeframes do signals cover?',
        a: 'We support 5m, 15m, 1h, 4h, and 1d timeframes. Short-term signals (5m, 15m) are best for scalping. Medium-term (1h, 4h) suit swing traders. Daily signals (1d) are for position traders and investors.',
      },
    ],
  },
  {
    id: 'paper-trading',
    icon: Bot,
    label: 'Paper Trading',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10 border-emerald-500/20',
    faqs: [
      {
        q: 'What is Paper Trading?',
        a: 'Paper Trading lets you practice with real Binance market prices using $10,000 in virtual funds. You can open Long/Short positions with up to 100x leverage, set stop losses and take profits, and track your P&L in real time — all with zero real money at risk.',
      },
      {
        q: 'Are the prices in Paper Trading real?',
        a: 'Yes. We fetch live prices from Binance every 10 seconds. Your paper trades simulate what would happen with real money at those exact market prices, giving you a realistic practice environment.',
      },
      {
        q: 'What is the AI Trade Coach?',
        a: 'After making paper trades, you can run the AI Trade Coach (powered by Grok xAI). It analyzes your full trade history, gives you an overall score out of 100, identifies your strengths and weaknesses, tells you what went wrong, and provides specific improvement tips.',
      },
      {
        q: 'Can I reset my paper trading wallet?',
        a: 'Yes. In the Pro Trading Terminal, there is a Reset button that clears all positions and resets your balance to $10,000. Use this to start fresh with a new strategy.',
      },
    ],
  },
  {
    id: 'telegram',
    icon: Bell,
    label: 'Telegram & Alerts',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10 border-blue-500/20',
    faqs: [
      {
        q: 'How do Telegram alerts work?',
        a: 'When you create or generate a signal, you can toggle "Send to Telegram" on. The signal is instantly formatted and pushed to your configured Telegram bot/channel — including asset, direction, entry, stop loss, take profits, leverage, and rationale.',
      },
      {
        q: 'How do I set up Telegram?',
        a: 'Go to your Profile settings tab in the dashboard and enter your Telegram Chat ID. You can test the connection with the "Test Telegram" button in the header. If you need help finding your Chat ID, contact our support team.',
      },
      {
        q: 'Can I receive alerts for watchlist price targets?',
        a: 'The Watchlist tab lets you set price alert levels for any asset. Manual alerts are displayed in the UI. Automated Telegram price alerts for watchlist items are on our roadmap.',
      },
    ],
  },
  {
    id: 'security',
    icon: Shield,
    label: 'Security & Privacy',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10 border-amber-500/20',
    faqs: [
      {
        q: 'Do you have access to my exchange account or funds?',
        a: 'Absolutely not. We never ask for your exchange API keys or wallet private keys. We have zero access to your funds. Our Paper Trading uses simulated balances only. You are always in full control of your real assets.',
      },
      {
        q: 'How is my data stored?',
        a: 'All user data is stored securely in Neon Database with row-level security — meaning only you can access your own signals, profile, and watchlist. Passwords are never stored in plain text. We follow SOC 2 compliant data practices.',
      },
      {
        q: 'Can I delete my account?',
        a: 'Yes. Contact support@zenithcryptos.io and we will permanently delete your account and all associated data within 72 hours, in compliance with GDPR.',
      },
    ],
  },
]

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border border-slate-700/50 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-800/30 transition-colors"
      >
        <span className="font-medium text-white pr-4">{q}</span>
        <ChevronDown
          className={`w-5 h-5 text-slate-400 flex-shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 text-slate-400 text-sm leading-relaxed border-t border-slate-700/50 pt-4">
              {a}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function FAQ() {
  const [activeCategory, setActiveCategory] = useState('getting-started')
  const active =
    categories.find((c) => c.id === activeCategory) ?? categories[0]

  return (
    <div className="min-h-screen bg-[#0A0F1C]">
      {/* Header */}
      <div className="bg-gradient-to-b from-slate-800/30 to-transparent border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-teal-500/10 border border-teal-500/20 mb-6">
              <HelpCircle className="w-8 h-8 text-teal-400" />
            </div>
            <h1
              className="text-4xl md:text-5xl font-bold text-white mb-4"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Frequently Asked Questions
            </h1>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              Everything you need to know about Zenith Cryptos. Can&apos;t find
              your answer?{' '}
              <a href="/contact" className="text-teal-400 hover:underline">
                Contact us
              </a>
              .
            </p>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 py-16">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Category sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all ${
                    activeCategory === cat.id
                      ? `${cat.bg} border ${cat.color}`
                      : 'hover:bg-slate-800/40 text-slate-400 border border-transparent'
                  }`}
                >
                  <cat.icon
                    className={`w-4 h-4 flex-shrink-0 ${
                      activeCategory === cat.id ? cat.color : ''
                    }`}
                  />
                  <span
                    className={`text-sm font-medium ${
                      activeCategory === cat.id ? 'text-white' : ''
                    }`}
                  >
                    {cat.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* FAQ list */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-3"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className={`p-2 rounded-xl ${active.bg} border`}>
                    <active.icon className={`w-5 h-5 ${active.color}`} />
                  </div>
                  <h2 className="text-xl font-bold text-white">
                    {active.label}
                  </h2>
                </div>
                {active.faqs.map((faq, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <FAQItem q={faq.q} a={faq.a} />
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>

            {/* Still have questions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mt-12 p-6 rounded-2xl bg-gradient-to-br from-teal-500/10 to-cyan-500/5 border border-teal-500/20 text-center"
            >
              <MessageCircle className="w-10 h-10 text-teal-400 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-white mb-2">
                Still have questions?
              </h3>
              <p className="text-slate-400 text-sm mb-4">
                Our team is available 24/7 via Telegram and responds to emails
                within 24 hours.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a
                  href="https://t.me/ZenithCryptos"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-500/20 border border-blue-500/30 text-blue-400 text-sm font-medium hover:bg-blue-500/30 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" /> Join Telegram
                </a>
                <a
                  href="/contact"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-500/20 border border-teal-500/30 text-teal-400 text-sm font-medium hover:bg-teal-500/30 transition-colors"
                >
                  <Lock className="w-4 h-4" /> Contact Support
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
