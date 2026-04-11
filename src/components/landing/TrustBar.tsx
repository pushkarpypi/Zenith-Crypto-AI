import { motion } from 'motion/react'
import { Shield, AlertTriangle, Award, Users } from 'lucide-react'

const trustItems = [
  {
    icon: Shield,
    title: 'Third-Party Audited',
    description: 'All trades verified by MyFXBook',
    color: 'text-teal-400',
    bgColor: 'bg-teal-500/10',
  },
  {
    icon: AlertTriangle,
    title: 'Risk Disclaimer',
    description: 'Trading involves substantial risk',
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
  },
  {
    icon: Award,
    title: 'No Guaranteed Profits',
    description: 'Past performance ≠ future results',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
  },
  {
    icon: Users,
    title: '15,000+ Members',
    description: 'Active trading community',
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/10',
  },
]

export function TrustBar() {
  return (
    <section className="py-12 bg-[#0A0F1C]">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {trustItems.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="flex items-center gap-4 p-4 rounded-xl bg-slate-800/30 border border-slate-700/50 hover:border-slate-600/50 transition-colors"
            >
              <div className={`p-3 rounded-lg ${item.bgColor}`}>
                <item.icon className={`w-5 h-5 ${item.color}`} />
              </div>
              <div>
                <h3 className="font-semibold text-white text-sm">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-400">{item.description}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Risk warning banner */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-8 p-4 rounded-xl bg-amber-500/5 border border-amber-500/20"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-slate-400 leading-relaxed">
              <span className="text-amber-400 font-medium">
                Important Risk Disclosure:
              </span>{' '}
              Trading cryptocurrencies, forex, and commodities involves
              substantial risk of loss and is not suitable for all investors.
              Never trade with money you cannot afford to lose. Past performance
              does not guarantee future results. Our signals are educational
              tools, not financial advice.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
