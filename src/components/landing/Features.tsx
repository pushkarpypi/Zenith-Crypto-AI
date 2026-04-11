import { motion } from 'motion/react'
import {
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Globe,
  LineChart,
  Lock,
  MessageSquare,
  PieChart,
  Rocket,
  Search,
  Target,
  Copy,
  Wallet,
} from 'lucide-react'

interface Feature {
  icon: React.ElementType
  title: string
  description: string
  color: string
  comingSoon?: boolean
}

const features: Feature[] = [
  {
    icon: Bell,
    title: 'Real-Time Signals',
    description:
      'Instant Telegram alerts with entry, TP, and SL levels. Never miss a trade opportunity.',
    color: 'from-teal-500 to-cyan-500',
  },
  {
    icon: BarChart3,
    title: 'Verified Performance',
    description:
      'Third-party audited track record. Every trade logged, including losses.',
    color: 'from-blue-500 to-indigo-500',
  },
  {
    icon: Globe,
    title: 'Multi-Asset Coverage',
    description:
      'Crypto spot & futures, forex majors, gold, and select commodities in one platform.',
    color: 'from-purple-500 to-pink-500',
  },
  {
    icon: Target,
    title: 'Risk Management',
    description:
      'Clear position sizing, stop-losses, and risk-reward ratios on every signal.',
    color: 'from-amber-500 to-orange-500',
  },
  {
    icon: LineChart,
    title: 'Deep Analysis',
    description:
      'Technical, fundamental, and on-chain analysis backing every trade idea.',
    color: 'from-emerald-500 to-teal-500',
  },
  {
    icon: BookOpen,
    title: 'Education Academy',
    description:
      'Learn from beginner basics to advanced strategies with structured courses.',
    color: 'from-rose-500 to-red-500',
  },
  {
    icon: Search,
    title: 'Market Scanner',
    description:
      'AI-powered screener for 3000+ assets with custom filters and alerts.',
    color: 'from-cyan-500 to-blue-500',
  },
  {
    icon: Bot,
    title: 'Auto-Trading',
    description:
      'Set rules once and let the platform execute trades automatically on your behalf.',
    color: 'from-violet-500 to-purple-500',
    comingSoon: true,
  },
  {
    icon: Copy,
    title: 'Copy Trading',
    description:
      'Automatically mirror trades from top-performing signal providers.',
    color: 'from-pink-500 to-rose-500',
    comingSoon: true,
  },
  {
    icon: Wallet,
    title: 'Wallet Binding',
    description:
      'Connect your crypto wallet for seamless portfolio integration.',
    color: 'from-orange-500 to-amber-500',
    comingSoon: true,
  },
  {
    icon: PieChart,
    title: 'Portfolio Tracking',
    description:
      'Connect your wallet or exchange to track performance in real-time.',
    color: 'from-indigo-500 to-blue-500',
    comingSoon: true,
  },
  {
    icon: MessageSquare,
    title: 'Community Forum',
    description:
      'Discuss trades, share ideas, and learn from 15,000+ active members.',
    color: 'from-teal-500 to-emerald-500',
  },
  {
    icon: Lock,
    title: 'Bank-Grade Security',
    description: '2FA, encrypted data, and no access to your funds. Ever.',
    color: 'from-slate-500 to-zinc-500',
  },
  {
    icon: Rocket,
    title: 'Beginner Friendly',
    description:
      'Clear explanations, risk levels, and step-by-step guidance for new traders.',
    color: 'from-cyan-500 to-teal-500',
  },
]

export function Features() {
  return (
    <section className="py-24 bg-gradient-to-b from-[#0A0F1C] to-[#0D1321]">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-sm font-medium mb-4">
            Platform Features
          </span>
          <h2
            className="text-4xl md:text-5xl font-bold text-white mb-4"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Everything You Need to
            <br />
            <span className="bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
              Trade with Confidence
            </span>
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Professional-grade tools and analysis, designed for traders of all
            experience levels.
          </p>
        </motion.div>

        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
              className={`group relative p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50 hover:border-slate-600/50 hover:bg-slate-800/50 transition-all duration-300 ${
                feature.comingSoon ? 'opacity-75' : ''
              }`}
            >
              {/* Coming Soon badge */}
              {feature.comingSoon && (
                <div className="absolute top-3 right-3">
                  <span className="px-2 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 text-[10px] font-semibold uppercase tracking-wider">
                    Coming Soon
                  </span>
                </div>
              )}

              {/* Gradient glow on hover */}
              <div
                className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}
              />

              <div className="relative">
                <div
                  className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.color} mb-4 ${feature.comingSoon ? 'opacity-60' : ''}`}
                >
                  <feature.icon className="w-5 h-5 text-white" />
                </div>

                <h3
                  className={`text-lg font-semibold text-white mb-2 ${feature.comingSoon ? 'text-slate-300' : ''}`}
                  style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  {feature.title}
                </h3>

                <p
                  className={`text-sm leading-relaxed ${feature.comingSoon ? 'text-slate-500' : 'text-slate-400'}`}
                >
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
