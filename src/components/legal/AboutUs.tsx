import { motion } from 'motion/react'
import {
  Users,
  Target,
  Shield,
  TrendingUp,
  Globe,
  Award,
  Zap,
  Heart,
  CheckCircle,
  Linkedin,
  Twitter,
} from 'lucide-react'

const stats = [
  { value: '50K+', label: 'Active Traders', icon: Users },
  { value: '87%', label: 'Win Rate', icon: TrendingUp },
  { value: '24/7', label: 'Market Coverage', icon: Globe },
  { value: '3+', label: 'Years Experience', icon: Award },
]

const values = [
  {
    icon: Shield,
    title: 'Transparency',
    description:
      'Every signal is tracked and verified. Our performance metrics are publicly available and independently audited.',
  },
  {
    icon: Target,
    title: 'Precision',
    description:
      'We combine AI-powered analysis with human expertise to deliver high-probability trading signals.',
  },
  {
    icon: Zap,
    title: 'Speed',
    description:
      'Real-time alerts via Telegram and email ensure you never miss a trading opportunity.',
  },
  {
    icon: Heart,
    title: 'Community',
    description:
      'We believe in empowering traders with education, not just signals. Your success is our success.',
  },
]

const team = [
  {
    name: 'Marcus Chen',
    role: 'Founder & CEO',
    bio: 'Former quantitative trader at Goldman Sachs with 15+ years in financial markets. MIT graduate in Financial Engineering.',
    image: null,
    linkedin: '#',
    twitter: '#',
  },
  {
    name: 'Sarah Williams',
    role: 'Chief Trading Officer',
    bio: 'Ex-hedge fund manager specializing in cryptocurrency and forex markets. Published author on technical analysis.',
    image: null,
    linkedin: '#',
    twitter: '#',
  },
  {
    name: 'David Park',
    role: 'Head of AI & Research',
    bio: 'PhD in Machine Learning from Stanford. Previously led AI trading systems at Two Sigma.',
    image: null,
    linkedin: '#',
    twitter: '#',
  },
  {
    name: 'Elena Rodriguez',
    role: 'Head of Risk Management',
    bio: 'CFA charterholder with expertise in portfolio risk management. Former VP at JP Morgan.',
    image: null,
    linkedin: '#',
    twitter: '#',
  },
]

const milestones = [
  { year: '2021', event: 'Zenith Cryptos founded in Zurich, Switzerland' },
  { year: '2022', event: 'Launched AI-powered signal generation system' },
  { year: '2022', event: 'Reached 10,000 active subscribers' },
  { year: '2023', event: 'Expanded to forex and commodities markets' },
  { year: '2023', event: 'Achieved SOC 2 Type II compliance' },
  { year: '2024', event: 'Surpassed 50,000 active traders worldwide' },
]

export function AboutUs() {
  return (
    <div className="min-h-screen bg-[#0A0F1C]">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-teal-500/10 via-transparent to-cyan-500/10" />
        <div className="max-w-7xl mx-auto px-6 py-24 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-sm font-medium mb-6">
              About Zenith Cryptos
            </span>
            <h1
              className="text-4xl md:text-6xl font-bold text-white mb-6"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Empowering Traders with{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-400">
                Transparent Signals
              </span>
            </h1>
            <p className="text-lg text-slate-400 leading-relaxed">
              We're on a mission to democratize professional-grade trading
              signals. Our team of experienced traders and AI engineers work
              together to deliver high-quality, verified signals across
              cryptocurrency, forex, and commodities markets.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="border-y border-slate-800 bg-slate-800/20">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-teal-500/20 mb-4">
                  <stat.icon className="w-6 h-6 text-teal-400" />
                </div>
                <p
                  className="text-3xl md:text-4xl font-bold text-white mb-1"
                  style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  {stat.value}
                </p>
                <p className="text-sm text-slate-400">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Our Story */}
      <div className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h2
              className="text-3xl md:text-4xl font-bold text-white mb-6"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Our Story
            </h2>
            <div className="space-y-4 text-slate-300 leading-relaxed">
              <p>
                Zenith Cryptos was born from a simple frustration: the trading
                signals industry was plagued by unverified claims, hidden
                performance, and lack of transparency. As experienced traders
                ourselves, we knew there had to be a better way.
              </p>
              <p>
                Founded in 2021 in Zurich, Switzerland, we set out to build a
                signals platform that we ourselves would want to use. One where
                every trade is tracked, every result is verified, and every
                subscriber has access to the same information.
              </p>
              <p>
                Today, we serve over 50,000 traders worldwide, combining
                cutting-edge AI technology with decades of human trading
                expertise. Our team includes former Wall Street quants, hedge
                fund managers, and machine learning engineers—all united by a
                passion for transparent, high-quality trading signals.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700/50">
              <h3 className="text-xl font-bold text-white mb-6">Our Journey</h3>
              <div className="space-y-4">
                {milestones.map((milestone, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full bg-teal-500" />
                      {index < milestones.length - 1 && (
                        <div className="w-0.5 h-full bg-slate-700 mt-1" />
                      )}
                    </div>
                    <div className="pb-4">
                      <p className="text-teal-400 font-medium text-sm">
                        {milestone.year}
                      </p>
                      <p className="text-slate-300">{milestone.event}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Our Values */}
      <div className="bg-slate-800/20 border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2
              className="text-3xl md:text-4xl font-bold text-white mb-4"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Our Values
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              These core principles guide everything we do at Zenith Cryptos.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700/50 hover:border-teal-500/30 transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center mb-4">
                  <value.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  {value.title}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Team Section */}
      <div className="max-w-7xl mx-auto px-6 py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2
            className="text-3xl md:text-4xl font-bold text-white mb-4"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Meet Our Team
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Industry veterans and innovators working together to deliver
            exceptional trading signals.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {team.map((member, index) => (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700/50 text-center"
            >
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-teal-500 to-cyan-500 mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl font-bold text-white">
                  {member.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </span>
              </div>
              <h3 className="text-lg font-bold text-white mb-1">
                {member.name}
              </h3>
              <p className="text-teal-400 text-sm mb-3">{member.role}</p>
              <p className="text-slate-400 text-sm leading-relaxed mb-4">
                {member.bio}
              </p>
              <div className="flex justify-center gap-3">
                <a
                  href={member.linkedin}
                  className="p-2 rounded-lg bg-slate-700/50 text-slate-400 hover:text-teal-400 transition-colors"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
                <a
                  href={member.twitter}
                  className="p-2 rounded-lg bg-slate-700/50 text-slate-400 hover:text-teal-400 transition-colors"
                >
                  <Twitter className="w-4 h-4" />
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Why Choose Us */}
      <div className="bg-gradient-to-b from-slate-800/20 to-transparent border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2
              className="text-3xl md:text-4xl font-bold text-white mb-4"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Why Traders Choose Us
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              'Verified performance with third-party audits',
              'Real-time signals via Telegram and email',
              'AI-powered analysis combined with human expertise',
              'Comprehensive risk management on every trade',
              'Educational resources and trading guides',
              '24/7 customer support from trading experts',
              'Multi-asset coverage: crypto, forex, commodities',
              'Transparent pricing with no hidden fees',
              'SOC 2 Type II certified security',
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center gap-3 p-4 rounded-xl bg-slate-800/30 border border-slate-700/50"
              >
                <CheckCircle className="w-5 h-5 text-teal-400 flex-shrink-0" />
                <span className="text-slate-300">{feature}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
