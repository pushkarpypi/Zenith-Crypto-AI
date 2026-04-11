import { motion } from 'motion/react'
import { FileText, Calendar, Mail } from 'lucide-react'

export function TermsOfService() {
  return (
    <div className="min-h-screen bg-[#0A0F1C]">
      {/* Header */}
      <div className="bg-gradient-to-b from-slate-800/50 to-transparent border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-6 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-teal-500/20 border border-teal-500/30 mb-6">
              <FileText className="w-8 h-8 text-teal-400" />
            </div>
            <h1
              className="text-4xl md:text-5xl font-bold text-white mb-4"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Terms of Service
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
          className="prose prose-invert prose-slate max-w-none"
        >
          <div className="space-y-8">
            <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
              <h2 className="text-2xl font-bold text-white mb-4">
                1. Acceptance of Terms
              </h2>
              <p className="text-slate-300 leading-relaxed">
                By accessing or using Zenith Cryptos ("the Service"), you agree
                to be bound by these Terms of Service. If you do not agree to
                these terms, please do not use our Service. These terms apply to
                all visitors, users, and others who access or use the Service.
              </p>
              <p className="text-slate-300 leading-relaxed mt-4">
                We reserve the right to update or modify these Terms at any time
                without prior notice. Your continued use of the Service after
                any such changes constitutes your acceptance of the new Terms.
              </p>
            </section>

            <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
              <h2 className="text-2xl font-bold text-white mb-4">
                2. Description of Service
              </h2>
              <p className="text-slate-300 leading-relaxed">
                Zenith Cryptos provides cryptocurrency, forex, and commodities
                trading signals, market analysis, educational content, and
                related tools. Our services include:
              </p>
              <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
                <li>
                  Real-time trading signals with entry, stop-loss, and
                  take-profit levels
                </li>
                <li>AI-powered market analysis and signal generation</li>
                <li>Sentiment analysis and market insights</li>
                <li>Telegram alerts and notifications</li>
                <li>Educational resources and trading guides</li>
                <li>Performance tracking and analytics</li>
              </ul>
            </section>

            <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
              <h2 className="text-2xl font-bold text-white mb-4">
                3. Risk Disclosure
              </h2>
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 mb-4">
                <p className="text-amber-400 font-medium">
                  ⚠️ Important Risk Warning
                </p>
              </div>
              <p className="text-slate-300 leading-relaxed">
                Trading cryptocurrencies, forex, and commodities involves
                substantial risk of loss and is not suitable for all investors.
                You should carefully consider whether trading is appropriate for
                you in light of your financial condition.
              </p>
              <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
                <li>Past performance is not indicative of future results</li>
                <li>You may lose some or all of your invested capital</li>
                <li>Leverage can amplify both gains and losses</li>
                <li>
                  Cryptocurrency markets are highly volatile and operate 24/7
                </li>
                <li>
                  Our signals are for informational purposes only and do not
                  constitute financial advice
                </li>
              </ul>
            </section>

            <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
              <h2 className="text-2xl font-bold text-white mb-4">
                4. User Accounts
              </h2>
              <p className="text-slate-300 leading-relaxed">
                To access certain features of the Service, you must create an
                account. You agree to:
              </p>
              <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
                <li>
                  Provide accurate, current, and complete information during
                  registration
                </li>
                <li>Maintain the security of your password and account</li>
                <li>
                  Accept responsibility for all activities that occur under your
                  account
                </li>
                <li>
                  Notify us immediately of any unauthorized use of your account
                </li>
                <li>Not share your account credentials with third parties</li>
              </ul>
              <p className="text-slate-300 leading-relaxed mt-4">
                We reserve the right to suspend or terminate accounts that
                violate these terms or engage in fraudulent or abusive behavior.
              </p>
            </section>

            <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
              <h2 className="text-2xl font-bold text-white mb-4">
                5. Subscription and Payments
              </h2>
              <p className="text-slate-300 leading-relaxed">
                Certain features of the Service require a paid subscription. By
                subscribing, you agree to:
              </p>
              <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
                <li>
                  Pay all applicable fees as described at the time of purchase
                </li>
                <li>Provide valid payment information</li>
                <li>Authorize recurring charges for subscription renewals</li>
                <li>
                  Cancel your subscription before the renewal date to avoid
                  charges
                </li>
              </ul>
              <p className="text-slate-300 leading-relaxed mt-4">
                All fees are non-refundable except as expressly stated in our
                Refund Policy. We reserve the right to change our pricing at any
                time with 30 days notice to existing subscribers.
              </p>
            </section>

            <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
              <h2 className="text-2xl font-bold text-white mb-4">
                6. Prohibited Uses
              </h2>
              <p className="text-slate-300 leading-relaxed">
                You agree not to use the Service to:
              </p>
              <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
                <li>Violate any applicable laws or regulations</li>
                <li>
                  Redistribute, resell, or share our signals without
                  authorization
                </li>
                <li>
                  Attempt to reverse engineer or copy our proprietary algorithms
                </li>
                <li>Interfere with or disrupt the Service or servers</li>
                <li>
                  Use automated systems to access the Service without permission
                </li>
                <li>Impersonate any person or entity</li>
                <li>
                  Engage in market manipulation or fraudulent trading activities
                </li>
              </ul>
            </section>

            <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
              <h2 className="text-2xl font-bold text-white mb-4">
                7. Intellectual Property
              </h2>
              <p className="text-slate-300 leading-relaxed">
                The Service and its original content, features, and
                functionality are owned by Zenith Cryptos and are protected by
                international copyright, trademark, patent, trade secret, and
                other intellectual property laws.
              </p>
              <p className="text-slate-300 leading-relaxed mt-4">
                You may not copy, modify, distribute, sell, or lease any part of
                our Service or included software, nor may you reverse engineer
                or attempt to extract the source code of that software.
              </p>
            </section>

            <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
              <h2 className="text-2xl font-bold text-white mb-4">
                8. Limitation of Liability
              </h2>
              <p className="text-slate-300 leading-relaxed">
                To the maximum extent permitted by law, Zenith Cryptos shall not
                be liable for any indirect, incidental, special, consequential,
                or punitive damages, including but not limited to:
              </p>
              <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
                <li>Loss of profits, revenue, or data</li>
                <li>Trading losses resulting from following our signals</li>
                <li>Service interruptions or technical failures</li>
                <li>Errors or inaccuracies in our content or signals</li>
                <li>Unauthorized access to your account</li>
              </ul>
            </section>

            <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
              <h2 className="text-2xl font-bold text-white mb-4">
                9. Governing Law
              </h2>
              <p className="text-slate-300 leading-relaxed">
                These Terms shall be governed by and construed in accordance
                with the laws of Switzerland, without regard to its conflict of
                law provisions. Any disputes arising from these Terms or the
                Service shall be resolved in the courts of Zurich, Switzerland.
              </p>
            </section>

            <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
              <h2 className="text-2xl font-bold text-white mb-4">
                10. Contact Information
              </h2>
              <p className="text-slate-300 leading-relaxed">
                If you have any questions about these Terms, please contact us:
              </p>
              <div className="mt-4 flex items-center gap-2 text-teal-400">
                <Mail className="w-4 h-4" />
                <a
                  href="mailto:legal@zenithcryptos.io"
                  className="hover:underline"
                >
                  legal@zenithcryptos.io
                </a>
              </div>
              <p className="text-slate-400 mt-4 text-sm">
                Zenith Cryptos AG
                <br />
                Bahnhofstrasse 42
                <br />
                8001 Zurich, Switzerland
              </p>
            </section>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
