import { motion } from 'motion/react'
import {
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Target,
  Shield,
  BarChart3,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

// Sample performance data
const monthlyReturns = [
  { month: 'Jan', return: 12.4, trades: 45 },
  { month: 'Feb', return: -3.2, trades: 38 },
  { month: 'Mar', return: 8.7, trades: 52 },
  { month: 'Apr', return: 15.3, trades: 41 },
  { month: 'May', return: 6.1, trades: 47 },
  { month: 'Jun', return: -1.8, trades: 39 },
]

const recentTrades = [
  {
    asset: 'BTC/USDT',
    type: 'Long',
    entry: '$67,200',
    exit: '$69,450',
    pnl: '+3.35%',
    status: 'win',
  },
  {
    asset: 'EUR/USD',
    type: 'Short',
    entry: '1.0892',
    exit: '1.0845',
    pnl: '+0.43%',
    status: 'win',
  },
  {
    asset: 'ETH/USDT',
    type: 'Long',
    entry: '$3,480',
    exit: '$3,420',
    pnl: '-1.72%',
    status: 'loss',
  },
  {
    asset: 'XAU/USD',
    type: 'Long',
    entry: '$2,320',
    exit: '$2,358',
    pnl: '+1.64%',
    status: 'win',
  },
  {
    asset: 'SOL/USDT',
    type: 'Long',
    entry: '$138.50',
    exit: '$145.20',
    pnl: '+4.84%',
    status: 'win',
  },
]

const stats = [
  {
    label: 'Total Return (YTD)',
    value: '+47.2%',
    icon: TrendingUp,
    color: 'text-teal-400',
  },
  { label: 'Win Rate', value: '73.4%', icon: Target, color: 'text-blue-400' },
  {
    label: 'Max Drawdown',
    value: '-8.2%',
    icon: Shield,
    color: 'text-amber-400',
  },
  {
    label: 'Sharpe Ratio',
    value: '2.14',
    icon: BarChart3,
    color: 'text-purple-400',
  },
]

function PerformanceChart() {
  const maxReturn = Math.max(...monthlyReturns.map((m) => Math.abs(m.return)))

  return (
    <div className="space-y-3">
      {monthlyReturns.map((month, index) => {
        const isPositive = month.return >= 0
        const width = (Math.abs(month.return) / maxReturn) * 100

        return (
          <motion.div
            key={month.month}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            className="flex items-center gap-4"
          >
            <span className="w-10 text-sm text-slate-400 font-medium">
              {month.month}
            </span>
            <div className="flex-1 h-8 bg-slate-800/50 rounded-lg overflow-hidden relative">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${width}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                className={`h-full rounded-lg ${isPositive ? 'bg-gradient-to-r from-teal-500/80 to-teal-400/80' : 'bg-gradient-to-r from-red-500/80 to-red-400/80'}`}
              />
              <div className="absolute inset-0 flex items-center px-3">
                <span
                  className={`text-sm font-semibold ${isPositive ? 'text-teal-100' : 'text-red-100'}`}
                >
                  {isPositive ? '+' : ''}
                  {month.return}%
                </span>
              </div>
            </div>
            <span className="w-16 text-xs text-slate-500 text-right">
              {month.trades} trades
            </span>
          </motion.div>
        )
      })}
    </div>
  )
}

export function Performance() {
  return (
    <section className="py-24 bg-[#0D1321]">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium mb-4">
            Verified Performance
          </span>
          <h2
            className="text-4xl md:text-5xl font-bold text-white mb-4"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Transparent Track Record
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Every trade logged and audited. Wins{' '}
            <span className="text-teal-400">and</span> losses — because trust is
            built on honesty.
          </p>
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50 text-center"
            >
              <stat.icon className={`w-6 h-6 ${stat.color} mx-auto mb-3`} />
              <p
                className="text-3xl font-bold text-white mb-1"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                {stat.value}
              </p>
              <p className="text-sm text-slate-400">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Main content grid */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Monthly returns chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50"
          >
            <div className="flex items-center justify-between mb-6">
              <h3
                className="text-lg font-semibold text-white"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Monthly Returns (2024)
              </h3>
              <span className="text-xs text-slate-500 px-2 py-1 rounded bg-slate-700/50">
                Audited by MyFXBook
              </span>
            </div>
            <PerformanceChart />
          </motion.div>

          {/* Recent trades */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50"
          >
            <div className="flex items-center justify-between mb-6">
              <h3
                className="text-lg font-semibold text-white"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Recent Signals
              </h3>
              <Button
                variant="ghost"
                size="sm"
                className="text-teal-400 hover:text-teal-300 hover:bg-teal-500/10"
              >
                View All
              </Button>
            </div>

            <div className="space-y-3">
              {recentTrades.map((trade, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50 border border-slate-700/30"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center ${trade.status === 'win' ? 'bg-teal-500/20' : 'bg-red-500/20'}`}
                    >
                      {trade.status === 'win' ? (
                        <ArrowUpRight className="w-4 h-4 text-teal-400" />
                      ) : (
                        <ArrowDownRight className="w-4 h-4 text-red-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">
                        {trade.asset}
                      </p>
                      <p className="text-xs text-slate-500">
                        {trade.type} • {trade.entry} → {trade.exit}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-semibold ${trade.status === 'win' ? 'text-teal-400' : 'text-red-400'}`}
                  >
                    {trade.pnl}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center mt-12"
        >
          <Button
            size="lg"
            variant="outline"
            className="border-slate-700 hover:bg-slate-800 text-white px-8"
          >
            View Full Performance History
          </Button>
        </motion.div>
      </div>
    </section>
  )
}
