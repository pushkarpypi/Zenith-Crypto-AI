import { motion } from 'motion/react'
import { Heart, Quote, Star, Sparkles } from 'lucide-react'

export function CreatorMessage() {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0D1321] via-[#0A0F1C] to-[#0D1321]" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-teal-500/5 rounded-full blur-[120px]" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-[100px]" />

      <div className="relative max-w-4xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          {/* Label */}
          <div className="flex items-center justify-center gap-2 mb-10">
            <Sparkles className="w-4 h-4 text-teal-400" />
            <span className="text-sm text-teal-400 font-medium tracking-wider uppercase">
              A message from the creator
            </span>
            <Sparkles className="w-4 h-4 text-teal-400" />
          </div>

          {/* Card */}
          <div className="relative p-8 md:p-12 rounded-3xl bg-gradient-to-br from-slate-800/60 to-slate-900/60 border border-slate-700/50 backdrop-blur-sm">
            {/* Corner glow */}
            <div className="absolute top-0 left-0 w-32 h-32 bg-teal-500/10 rounded-3xl blur-xl" />
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-purple-500/10 rounded-3xl blur-xl" />

            {/* Quote mark */}
            <Quote className="w-10 h-10 text-teal-500/30 mb-6" />

            {/* Message */}
            <div className="relative space-y-5 text-slate-300 text-lg leading-relaxed">
              <p>
                When I first stepped into the world of crypto trading, I was
                overwhelmed. Charts, indicators, leverage, liquidations — it
                felt like a language only Wall Street insiders could speak.
              </p>
              <p>
                I lost money. I made mistakes that could have been avoided. And
                I kept asking myself:{' '}
                <span className="text-white font-medium italic">
                  &ldquo;Why isn&apos;t there a place where real, honest,
                  AI-powered signals are given freely to those who need them
                  most?&rdquo;
                </span>
              </p>
              <p>So I built it.</p>
              <p>
                Zenith Cryptos is my answer to every frustrated trader
                who&apos;s ever been misled by a &ldquo;guru&rdquo; or lost
                sleep over a bad position. This platform is built on one
                principle:{' '}
                <span className="text-teal-400 font-semibold">
                  transparency above everything
                </span>
                . Every signal is tracked. Every loss is logged. Nothing is
                hidden.
              </p>
              <p>
                The AI doesn&apos;t gamble. It analyzes. It studies RSI, MACD,
                volume, trend — and only fires when the confluence is strong. We
                aim for 70–80% win rates not as a marketing number, but as a
                disciplined target we hold ourselves accountable to every single
                day.
              </p>
              <p className="text-white font-medium">
                Whether you have $100 or $100,000 — you deserve the same quality
                signals a hedge fund gets. That&apos;s what we&apos;re here for.
              </p>
              <p>Trade smart. Protect your capital. And never stop learning.</p>
            </div>

            {/* Signature */}
            <div className="mt-10 pt-8 border-t border-slate-700/50 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center text-2xl font-black text-black">
                  Z
                </div>
                <div>
                  <p
                    className="text-white font-bold text-lg"
                    style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                  >
                    The Zenith Team
                  </p>
                  <p className="text-slate-500 text-sm">
                    Founders &amp; Builders of Zenith Cryptos
                  </p>
                </div>
              </div>
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 text-amber-400 fill-amber-400"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Bottom note */}
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="text-center mt-8 text-slate-500 text-sm flex items-center justify-center gap-2"
          >
            <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
            Built with love, powered by AI, backed by real trading experience
            <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
          </motion.p>
        </motion.div>
      </div>
    </section>
  )
}
