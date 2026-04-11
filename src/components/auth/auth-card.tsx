import * as React from 'react'
import { motion } from 'motion/react'
import { Link } from '@tanstack/react-router'
import { TrendingUp, Shield, Zap } from 'lucide-react'

interface AuthCardProps {
  title: string
  description: string
  children: React.ReactNode
}

const trustPoints = [
  { icon: TrendingUp, text: '70-80% verified win rate' },
  { icon: Shield, text: 'Bank-grade security, zero fund access' },
  { icon: Zap, text: 'Real-time AI-powered signals' },
]

export function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <div className="min-h-screen w-full flex bg-[#0A0F1C]">
      {/* Left panel - branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-teal-500/10 via-transparent to-cyan-500/5" />
        <div className="absolute top-1/3 -left-20 w-80 h-80 bg-teal-500/15 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-0 w-60 h-60 bg-purple-500/10 rounded-full blur-[80px]" />

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />

        {/* Logo */}
        <Link to="/" className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center shadow-lg shadow-teal-500/30">
            <span
              className="text-black font-black text-xl"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Z
            </span>
          </div>
          <span
            className="text-2xl font-bold text-white"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Zenith Cryptos
          </span>
        </Link>

        {/* Main message */}
        <div className="relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <p className="text-teal-400 text-sm font-medium tracking-wider uppercase mb-4">
              Professional Trading Signals
            </p>
            <h2
              className="text-4xl xl:text-5xl font-bold text-white leading-tight mb-6"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Trade smarter,
              <br />
              <span className="bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
                not harder.
              </span>
            </h2>
            <p className="text-slate-400 text-lg leading-relaxed mb-8 max-w-sm">
              Join thousands of traders who trust Zenith Cryptos for AI-powered
              signals, real market data, and transparent performance tracking.
            </p>

            {/* Trust points */}
            <div className="space-y-3">
              {trustPoints.map((point, i) => (
                <motion.div
                  key={point.text}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-teal-500/15 border border-teal-500/20 flex items-center justify-center flex-shrink-0">
                    <point.icon className="w-4 h-4 text-teal-400" />
                  </div>
                  <span className="text-slate-300 text-sm">{point.text}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Quote */}
        <div className="relative p-5 rounded-2xl bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm">
          <p className="text-slate-300 text-sm italic leading-relaxed">
            &ldquo;The best traders aren&apos;t the ones who take the most risk.
            They&apos;re the ones who understand it best.&rdquo;
          </p>
          <p className="text-teal-400 text-xs mt-2 font-medium">
            — Zenith Cryptos
          </p>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-6 lg:p-12">
        {/* Mobile logo */}
        <Link to="/" className="lg:hidden flex items-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center">
            <span className="text-black font-bold text-lg">Z</span>
          </div>
          <span
            className="text-xl font-bold text-white"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Zenith Cryptos
          </span>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="mb-8">
            <h1
              className="text-3xl font-bold text-white mb-2"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              {title}
            </h1>
            <p className="text-slate-400">{description}</p>
          </div>

          <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-8 backdrop-blur-sm">
            {children}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
