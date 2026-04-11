import { motion } from 'motion/react'
import {
  AlertTriangle,
  Calendar,
  Mail,
  TrendingDown,
  DollarSign,
  Clock,
  Shield,
  Brain,
  Zap,
  Scale,
} from 'lucide-react'

const riskCategories = [
  {
    icon: TrendingDown,
    title: 'Market Volatility Risk',
    color: 'red',
    points: [
      'Cryptocurrency markets can experience extreme price swings of 10-50% within hours',
      'Forex markets are affected by geopolitical events, economic data, and central bank decisions',
      'Commodity prices can be impacted by supply disruptions, weather events, and global demand shifts',
      'Historical volatility does not predict future volatility',
    ],
  },
  {
    icon: Zap,
    title: 'Leverage Risk',
    color: 'amber',
    points: [
      'Leverage amplifies both potential profits AND losses',
      'A 10x leveraged position can be liquidated with just a 10% adverse price movement',
      'Margin calls may require additional capital or result in forced liquidation',
      'High leverage is suitable only for experienced traders with proper risk management',
    ],
  },
  {
    icon: Clock,
    title: 'Timing & Execution Risk',
    color: 'purple',
    points: [
      'Signal delivery may be delayed due to network or technical issues',
      'Market conditions can change rapidly between signal issuance and execution',
      'Slippage may result in different entry/exit prices than specified',
      '24/7 crypto markets require constant monitoring or automated systems',
    ],
  },
  {
    icon: Brain,
    title: 'Signal Accuracy Risk',
    color: 'cyan',
    points: [
      'No trading signal or strategy guarantees profits',
      'Past performance of our signals does not guarantee future results',
      'AI-generated signals are based on historical patterns that may not repeat',
      'Market conditions can invalidate technical analysis at any time',
    ],
  },
  {
    icon: DollarSign,
    title: 'Financial Risk',
    color: 'teal',
    points: [
      'You may lose some or all of your invested capital',
      'Never invest money you cannot afford to lose',
      'Trading should not be your primary source of income unless you are a professional',
      'Consider your financial situation, investment objectives, and risk tolerance',
    ],
  },
  {
    icon: Scale,
    title: 'Regulatory Risk',
    color: 'blue',
    points: [
      'Cryptocurrency regulations vary by jurisdiction and are constantly evolving',
      'Some assets may become restricted or banned in certain countries',
      'Tax implications of trading vary by location and should be considered',
      'Exchange or broker failures may result in loss of funds',
    ],
  },
]

export function RiskDisclosure() {
  return (
    <div className="min-h-screen bg-[#0A0F1C]">
      {/* Header */}
      <div className="bg-gradient-to-b from-red-900/20 to-transparent border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-6 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-red-500/20 border border-red-500/30 mb-6">
              <AlertTriangle className="w-8 h-8 text-red-400" />
            </div>
            <h1
              className="text-4xl md:text-5xl font-bold text-white mb-4"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Risk Disclosure
            </h1>
            <div className="flex items-center justify-center gap-2 text-slate-400">
              <Calendar className="w-4 h-4" />
              <span>Last updated: January 15, 2024</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-8"
        >
          {/* Important Warning */}
          <section className="p-6 rounded-2xl bg-red-500/10 border border-red-500/30">
            <div className="flex items-start gap-4">
              <AlertTriangle className="w-8 h-8 text-red-400 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-bold text-red-400 mb-3">
                  Important Warning
                </h2>
                <p className="text-slate-300 leading-relaxed">
                  Trading cryptocurrencies, forex, and commodities carries a
                  high level of risk and may not be suitable for all investors.
                  Before deciding to trade, you should carefully consider your
                  investment objectives, level of experience, and risk appetite.
                  The possibility exists that you could sustain a loss of some
                  or all of your initial investment.
                </p>
                <p className="text-slate-300 leading-relaxed mt-4">
                  <strong className="text-white">
                    You should not invest money that you cannot afford to lose.
                  </strong>
                </p>
              </div>
            </div>
          </section>

          {/* Introduction */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-4">
              Understanding the Risks
            </h2>
            <p className="text-slate-300 leading-relaxed">
              Zenith Cryptos provides trading signals and market analysis for
              educational and informational purposes. This Risk Disclosure
              statement is designed to help you understand the various risks
              associated with trading financial instruments. Please read this
              document carefully before using our services.
            </p>
            <p className="text-slate-300 leading-relaxed mt-4">
              By using our platform, you acknowledge that you have read,
              understood, and accepted the risks outlined in this disclosure.
            </p>
          </section>

          {/* Risk Categories */}
          <div className="space-y-6">
            {riskCategories.map((category, index) => {
              const colorClasses = {
                red: 'bg-red-500/20 text-red-400 border-red-500/30',
                amber: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
                purple: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
                cyan: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
                teal: 'bg-teal-500/20 text-teal-400 border-teal-500/30',
                blue: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
              }[category.color]

              return (
                <motion.section
                  key={category.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`p-2 rounded-lg border ${colorClasses}`}>
                      <category.icon className="w-5 h-5" />
                    </div>
                    <h2 className="text-xl font-bold text-white">
                      {category.title}
                    </h2>
                  </div>
                  <ul className="space-y-3">
                    {category.points.map((point, pointIndex) => (
                      <li
                        key={pointIndex}
                        className="flex items-start gap-3 text-slate-300"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-500 mt-2 flex-shrink-0" />
                        <span className="leading-relaxed">{point}</span>
                      </li>
                    ))}
                  </ul>
                </motion.section>
              )
            })}
          </div>

          {/* Not Financial Advice */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-6 h-6 text-teal-400" />
              <h2 className="text-2xl font-bold text-white">
                Not Financial Advice
              </h2>
            </div>
            <p className="text-slate-300 leading-relaxed">
              The information provided by Zenith Cryptos, including but not
              limited to trading signals, market analysis, educational content,
              and any other materials, is for informational and educational
              purposes only. It should not be construed as:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
              <li>Investment advice or recommendations</li>
              <li>Financial planning or tax advice</li>
              <li>
                An offer or solicitation to buy or sell any financial instrument
              </li>
              <li>A guarantee of future performance or returns</li>
              <li>Professional trading guidance</li>
            </ul>
            <p className="text-slate-300 leading-relaxed mt-4">
              Always consult with a qualified financial advisor, tax
              professional, or other appropriate expert before making any
              investment decisions.
            </p>
          </section>

          {/* Your Responsibilities */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-4">
              Your Responsibilities
            </h2>
            <p className="text-slate-300 leading-relaxed">
              As a user of our services, you are responsible for:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
              <li>
                Conducting your own research and due diligence before executing
                any trade
              </li>
              <li>
                Understanding the specific risks associated with each asset
                class you trade
              </li>
              <li>
                Implementing proper risk management strategies, including
                position sizing and stop-losses
              </li>
              <li>
                Ensuring compliance with all applicable laws and regulations in
                your jurisdiction
              </li>
              <li>
                Maintaining adequate capital reserves and not over-leveraging
                your positions
              </li>
              <li>Keeping your trading accounts and credentials secure</li>
              <li>Reporting any suspicious activity or security concerns</li>
            </ul>
          </section>

          {/* Limitation of Liability */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-4">
              Limitation of Liability
            </h2>
            <p className="text-slate-300 leading-relaxed">
              To the maximum extent permitted by applicable law, Zenith Cryptos,
              its officers, directors, employees, agents, and affiliates shall
              not be liable for any direct, indirect, incidental, special,
              consequential, or punitive damages arising from:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
              <li>
                Your use of or reliance on our trading signals or analysis
              </li>
              <li>Any trading decisions you make based on our content</li>
              <li>Losses incurred from market movements or volatility</li>
              <li>Technical failures, delays, or interruptions in service</li>
              <li>Errors or inaccuracies in our signals or content</li>
              <li>
                Third-party actions, including exchange or broker failures
              </li>
            </ul>
          </section>

          {/* Acknowledgment */}
          <section className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/30">
            <h2 className="text-xl font-bold text-amber-400 mb-4">
              Acknowledgment
            </h2>
            <p className="text-slate-300 leading-relaxed">
              By using Zenith Cryptos services, you acknowledge and agree that:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
              <li>
                You have read and understood this Risk Disclosure in its
                entirety
              </li>
              <li>
                You understand the risks involved in trading financial
                instruments
              </li>
              <li>
                You are solely responsible for your trading decisions and their
                outcomes
              </li>
              <li>
                You will not hold Zenith Cryptos liable for any trading losses
              </li>
              <li>
                You meet the legal age requirement for trading in your
                jurisdiction
              </li>
            </ul>
          </section>

          {/* Contact */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-4">
              Questions About Risk
            </h2>
            <p className="text-slate-300 leading-relaxed">
              If you have any questions about the risks involved in trading or
              need clarification on any aspect of this disclosure, please
              contact us:
            </p>
            <div className="mt-4 flex items-center gap-2 text-teal-400">
              <Mail className="w-4 h-4" />
              <a
                href="mailto:risk@zenithcryptos.io"
                className="hover:underline"
              >
                risk@zenithcryptos.io
              </a>
            </div>
            <p className="text-slate-400 mt-4 text-sm">
              Zenith Cryptos AG
              <br />
              Risk Management Department
              <br />
              Bahnhofstrasse 42
              <br />
              8001 Zurich, Switzerland
            </p>
          </section>
        </motion.div>
      </div>
    </div>
  )
}
