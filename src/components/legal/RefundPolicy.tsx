import { motion } from 'motion/react'
import {
  RefreshCcw,
  Calendar,
  Mail,
  CheckCircle,
  XCircle,
  Clock,
  CreditCard,
  AlertCircle,
} from 'lucide-react'

const eligibleRefunds = [
  'First-time subscribers within 7 days of initial payment',
  'Technical issues preventing access to the service',
  'Duplicate charges or billing errors',
  'Service not delivered as described',
  'Account termination by Zenith Cryptos',
]

const nonEligibleRefunds = [
  'Requests made after the 7-day guarantee period',
  'Dissatisfaction with trading signal performance',
  'Failure to follow signal instructions correctly',
  'Market losses incurred while using our signals',
  'Partial month refunds for cancelled subscriptions',
  'Promotional or discounted subscriptions',
  'Enterprise or custom plan agreements',
]

const refundProcess = [
  {
    step: 1,
    title: 'Submit Request',
    description:
      'Email our support team at refunds@zenithcryptos.io with your account details and reason for refund.',
  },
  {
    step: 2,
    title: 'Review Period',
    description:
      'Our team will review your request within 2-3 business days and may request additional information.',
  },
  {
    step: 3,
    title: 'Decision',
    description:
      'You will receive an email notification with our decision and any next steps.',
  },
  {
    step: 4,
    title: 'Processing',
    description:
      'Approved refunds are processed within 5-10 business days to your original payment method.',
  },
]

export function RefundPolicy() {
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
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-purple-500/20 border border-purple-500/30 mb-6">
              <RefreshCcw className="w-8 h-8 text-purple-400" />
            </div>
            <h1
              className="text-4xl md:text-5xl font-bold text-white mb-4"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Refund Policy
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
          {/* 7-Day Guarantee */}
          <section className="p-6 rounded-2xl bg-gradient-to-br from-teal-500/10 to-cyan-500/10 border border-teal-500/30">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-teal-500/20">
                <CheckCircle className="w-6 h-6 text-teal-400" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white mb-3">
                  7-Day Money-Back Guarantee
                </h2>
                <p className="text-slate-300 leading-relaxed">
                  We're confident in the value of our trading signals. That's
                  why we offer a{' '}
                  <strong className="text-teal-400">
                    7-day money-back guarantee
                  </strong>{' '}
                  for all new subscribers. If you're not satisfied with our
                  service within the first 7 days of your subscription, simply
                  contact us for a full refund—no questions asked.
                </p>
              </div>
            </div>
          </section>

          {/* Introduction */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-4">
              Our Commitment
            </h2>
            <p className="text-slate-300 leading-relaxed">
              At Zenith Cryptos, we strive to provide exceptional value through
              our trading signals and educational content. We understand that
              sometimes things don't work out as expected, and we want to make
              the refund process as straightforward as possible.
            </p>
            <p className="text-slate-300 leading-relaxed mt-4">
              This policy outlines the circumstances under which refunds may be
              granted and the process for requesting one.
            </p>
          </section>

          {/* Eligible for Refund */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle className="w-6 h-6 text-teal-400" />
              <h2 className="text-2xl font-bold text-white">
                Eligible for Refund
              </h2>
            </div>
            <p className="text-slate-300 leading-relaxed mb-4">
              You may be eligible for a refund in the following situations:
            </p>
            <ul className="space-y-3">
              {eligibleRefunds.map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-teal-400 flex-shrink-0 mt-0.5" />
                  <span className="text-slate-300">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Not Eligible for Refund */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <div className="flex items-center gap-3 mb-4">
              <XCircle className="w-6 h-6 text-red-400" />
              <h2 className="text-2xl font-bold text-white">
                Not Eligible for Refund
              </h2>
            </div>
            <p className="text-slate-300 leading-relaxed mb-4">
              Refunds will generally not be granted in the following cases:
            </p>
            <ul className="space-y-3">
              {nonEligibleRefunds.map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <span className="text-slate-300">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Important Notice */}
          <section className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/30">
            <div className="flex items-start gap-4">
              <AlertCircle className="w-6 h-6 text-amber-400 flex-shrink-0" />
              <div>
                <h3 className="text-lg font-bold text-amber-400 mb-2">
                  Important Notice
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Trading signals are provided for informational purposes only.
                  Market performance varies, and past results do not guarantee
                  future outcomes. Refunds are not granted based on trading
                  losses or signal performance, as these are inherent risks of
                  trading that you accept when using our service.
                </p>
              </div>
            </div>
          </section>

          {/* Refund Process */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-6">
              How to Request a Refund
            </h2>
            <div className="space-y-6">
              {refundProcess.map((step, index) => (
                <div key={step.step} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-10 h-10 rounded-full bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-400 font-bold">
                      {step.step}
                    </div>
                    {index < refundProcess.length - 1 && (
                      <div className="w-0.5 h-full bg-slate-700 mt-2" />
                    )}
                  </div>
                  <div className="pb-6">
                    <h3 className="text-lg font-semibold text-white mb-1">
                      {step.title}
                    </h3>
                    <p className="text-slate-400 text-sm leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Processing Times */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-6 h-6 text-cyan-400" />
              <h2 className="text-2xl font-bold text-white">
                Processing Times
              </h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-700/30">
                <h4 className="font-medium text-white mb-2">Review Period</h4>
                <p className="text-slate-400 text-sm">
                  2-3 business days from request submission
                </p>
              </div>
              <div className="p-4 rounded-xl bg-slate-700/30">
                <h4 className="font-medium text-white mb-2">
                  Refund Processing
                </h4>
                <p className="text-slate-400 text-sm">
                  5-10 business days after approval
                </p>
              </div>
              <div className="p-4 rounded-xl bg-slate-700/30">
                <h4 className="font-medium text-white mb-2">Credit Card</h4>
                <p className="text-slate-400 text-sm">
                  May take 1-2 billing cycles to appear
                </p>
              </div>
              <div className="p-4 rounded-xl bg-slate-700/30">
                <h4 className="font-medium text-white mb-2">Cryptocurrency</h4>
                <p className="text-slate-400 text-sm">
                  Refunded in USD equivalent at time of refund
                </p>
              </div>
            </div>
          </section>

          {/* Payment Methods */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <div className="flex items-center gap-3 mb-4">
              <CreditCard className="w-6 h-6 text-purple-400" />
              <h2 className="text-2xl font-bold text-white">Refund Methods</h2>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Refunds are processed to the original payment method used for the
              purchase:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
              <li>
                <strong className="text-white">Credit/Debit Cards:</strong>{' '}
                Refunded to the same card
              </li>
              <li>
                <strong className="text-white">PayPal:</strong> Refunded to your
                PayPal account
              </li>
              <li>
                <strong className="text-white">Cryptocurrency:</strong> Refunded
                in USDT or USDC to a wallet address you provide
              </li>
              <li>
                <strong className="text-white">Bank Transfer:</strong> Refunded
                to the originating bank account
              </li>
            </ul>
          </section>

          {/* Subscription Cancellation */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-4">
              Subscription Cancellation
            </h2>
            <p className="text-slate-300 leading-relaxed">
              You can cancel your subscription at any time from your account
              settings. Please note:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
              <li>
                Cancellation takes effect at the end of your current billing
                period
              </li>
              <li>
                You will retain access to all features until your subscription
                expires
              </li>
              <li>
                No partial refunds are provided for unused time in a billing
                period
              </li>
              <li>
                You can resubscribe at any time, but promotional rates may not
                apply
              </li>
            </ul>
          </section>

          {/* Contact */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-4">
              Contact for Refunds
            </h2>
            <p className="text-slate-300 leading-relaxed">
              To request a refund or if you have questions about this policy,
              please contact our billing team:
            </p>
            <div className="mt-4 flex items-center gap-2 text-teal-400">
              <Mail className="w-4 h-4" />
              <a
                href="mailto:refunds@zenithcryptos.io"
                className="hover:underline"
              >
                refunds@zenithcryptos.io
              </a>
            </div>
            <p className="text-slate-400 mt-4 text-sm">
              Please include your account email, subscription ID, and reason for
              the refund request in your email.
            </p>
          </section>
        </motion.div>
      </div>
    </div>
  )
}
