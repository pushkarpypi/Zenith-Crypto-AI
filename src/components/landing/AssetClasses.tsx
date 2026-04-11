import { motion } from 'motion/react'
import {
  Bitcoin,
  DollarSign,
  Gem,
  TrendingUp,
  Zap,
  BarChart2,
} from 'lucide-react'

const assetClasses = [
  {
    icon: Bitcoin,
    name: 'Crypto Spot',
    description: 'BTC, ETH, SOL, and 50+ altcoins with spot trading signals.',
    assets: ['Bitcoin', 'Ethereum', 'Solana', 'BNB', 'XRP'],
    signals: '25-30/week',
    color: 'from-orange-500 to-amber-500',
    bgGlow: 'bg-orange-500/20',
  },
  {
    icon: Zap,
    name: 'Crypto Futures',
    description:
      'Perpetual futures with leverage guidance and risk management.',
    assets: ['BTC Perp', 'ETH Perp', 'SOL Perp', 'DOGE Perp'],
    signals: '15-20/week',
    color: 'from-purple-500 to-violet-500',
    bgGlow: 'bg-purple-500/20',
  },
  {
    icon: BarChart2,
    name: 'Crypto Options',
    description: 'Options strategies for hedging and directional plays.',
    assets: ['BTC Options', 'ETH Options'],
    signals: '5-8/week',
    color: 'from-pink-500 to-rose-500',
    bgGlow: 'bg-pink-500/20',
  },
  {
    icon: DollarSign,
    name: 'Forex Majors',
    description: 'Major currency pairs with macro analysis and tight spreads.',
    assets: ['EUR/USD', 'GBP/USD', 'USD/JPY', 'AUD/USD'],
    signals: '10-15/week',
    color: 'from-blue-500 to-cyan-500',
    bgGlow: 'bg-blue-500/20',
  },
  {
    icon: Gem,
    name: 'Gold & Silver',
    description: 'Precious metals trading with safe-haven analysis.',
    assets: ['XAU/USD', 'XAG/USD'],
    signals: '5-8/week',
    color: 'from-yellow-500 to-amber-400',
    bgGlow: 'bg-yellow-500/20',
  },
  {
    icon: TrendingUp,
    name: 'Indices',
    description: 'Major stock indices for macro exposure.',
    assets: ['S&P 500', 'NASDAQ', 'DAX'],
    signals: '3-5/week',
    color: 'from-emerald-500 to-teal-500',
    bgGlow: 'bg-emerald-500/20',
  },
]

export function AssetClasses() {
  return (
    <section className="py-24 bg-gradient-to-b from-[#0D1321] to-[#0A0F1C]">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-sm font-medium mb-4">
            Multi-Asset Coverage
          </span>
          <h2
            className="text-4xl md:text-5xl font-bold text-white mb-4"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            One Platform,
            <br />
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              All Markets
            </span>
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Diversify your trading across crypto, forex, and commodities — all
            with the same rigorous analysis.
          </p>
        </motion.div>

        {/* Asset cards grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assetClasses.map((asset, index) => (
            <motion.div
              key={asset.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group relative p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50 hover:border-slate-600/50 transition-all duration-300 overflow-hidden"
            >
              {/* Background glow */}
              <div
                className={`absolute -top-20 -right-20 w-40 h-40 ${asset.bgGlow} rounded-full blur-3xl opacity-0 group-hover:opacity-50 transition-opacity duration-500`}
              />

              <div className="relative">
                {/* Icon and title */}
                <div className="flex items-start justify-between mb-4">
                  <div
                    className={`p-3 rounded-xl bg-gradient-to-br ${asset.color}`}
                  >
                    <asset.icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-xs text-slate-500 px-2 py-1 rounded-full bg-slate-700/50">
                    {asset.signals}
                  </span>
                </div>

                <h3
                  className="text-xl font-semibold text-white mb-2"
                  style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  {asset.name}
                </h3>

                <p className="text-sm text-slate-400 mb-4 leading-relaxed">
                  {asset.description}
                </p>

                {/* Asset tags */}
                <div className="flex flex-wrap gap-2">
                  {asset.assets.map((a) => (
                    <span
                      key={a}
                      className="text-xs px-2 py-1 rounded-md bg-slate-700/50 text-slate-300"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom note */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="text-center text-sm text-slate-500 mt-12"
        >
          Signal frequency varies based on market conditions. Quality over
          quantity — always.
        </motion.p>
      </div>
    </section>
  )
}
