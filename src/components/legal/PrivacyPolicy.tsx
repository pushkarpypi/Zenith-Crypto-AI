import { motion } from 'motion/react'
import {
  Shield,
  Calendar,
  Mail,
  Lock,
  Eye,
  Database,
  Globe,
} from 'lucide-react'

export function PrivacyPolicy() {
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
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-cyan-500/20 border border-cyan-500/30 mb-6">
              <Shield className="w-8 h-8 text-cyan-400" />
            </div>
            <h1
              className="text-4xl md:text-5xl font-bold text-white mb-4"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Privacy Policy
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
          {/* Introduction */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-4">Introduction</h2>
            <p className="text-slate-300 leading-relaxed">
              At Zenith Cryptos, we take your privacy seriously. This Privacy
              Policy explains how we collect, use, disclose, and safeguard your
              information when you use our trading signals platform and related
              services. Please read this policy carefully to understand our
              practices regarding your personal data.
            </p>
          </section>

          {/* Information We Collect */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <div className="flex items-center gap-3 mb-4">
              <Database className="w-6 h-6 text-teal-400" />
              <h2 className="text-2xl font-bold text-white">
                Information We Collect
              </h2>
            </div>

            <h3 className="text-lg font-semibold text-white mt-6 mb-3">
              Personal Information
            </h3>
            <p className="text-slate-300 leading-relaxed">
              We may collect personal information that you voluntarily provide
              when using our Service:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-3 space-y-2">
              <li>Name and email address when creating an account</li>
              <li>Payment information when subscribing to premium services</li>
              <li>Telegram username for alert notifications</li>
              <li>Trading preferences and watchlist selections</li>
              <li>Communication history with our support team</li>
            </ul>

            <h3 className="text-lg font-semibold text-white mt-6 mb-3">
              Automatically Collected Information
            </h3>
            <p className="text-slate-300 leading-relaxed">
              When you access our Service, we automatically collect certain
              information:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-3 space-y-2">
              <li>
                Device information (browser type, operating system, device type)
              </li>
              <li>IP address and approximate location</li>
              <li>Usage data (pages visited, features used, time spent)</li>
              <li>Cookies and similar tracking technologies</li>
            </ul>
          </section>

          {/* How We Use Your Information */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <div className="flex items-center gap-3 mb-4">
              <Eye className="w-6 h-6 text-purple-400" />
              <h2 className="text-2xl font-bold text-white">
                How We Use Your Information
              </h2>
            </div>
            <p className="text-slate-300 leading-relaxed">
              We use the collected information for various purposes:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
              <li>To provide and maintain our Service</li>
              <li>To send trading signals and alerts via email or Telegram</li>
              <li>To process payments and manage subscriptions</li>
              <li>
                To personalize your experience and provide relevant content
              </li>
              <li>
                To communicate with you about updates, promotions, and support
              </li>
              <li>To analyze usage patterns and improve our Service</li>
              <li>To detect and prevent fraud or abuse</li>
              <li>To comply with legal obligations</li>
            </ul>
          </section>

          {/* Data Sharing */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <div className="flex items-center gap-3 mb-4">
              <Globe className="w-6 h-6 text-amber-400" />
              <h2 className="text-2xl font-bold text-white">
                Data Sharing and Disclosure
              </h2>
            </div>
            <p className="text-slate-300 leading-relaxed">
              We do not sell your personal information. We may share your data
              in the following circumstances:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
              <li>
                <strong className="text-white">Service Providers:</strong>{' '}
                Third-party vendors who assist in operating our Service (payment
                processors, email services, analytics)
              </li>
              <li>
                <strong className="text-white">Legal Requirements:</strong> When
                required by law or to protect our rights
              </li>
              <li>
                <strong className="text-white">Business Transfers:</strong> In
                connection with a merger, acquisition, or sale of assets
              </li>
              <li>
                <strong className="text-white">With Your Consent:</strong> When
                you explicitly agree to share your information
              </li>
            </ul>
          </section>

          {/* Data Security */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <div className="flex items-center gap-3 mb-4">
              <Lock className="w-6 h-6 text-teal-400" />
              <h2 className="text-2xl font-bold text-white">Data Security</h2>
            </div>
            <p className="text-slate-300 leading-relaxed">
              We implement industry-standard security measures to protect your
              personal information:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
              <li>SSL/TLS encryption for all data transmission</li>
              <li>Encrypted storage of sensitive data</li>
              <li>Regular security audits and penetration testing</li>
              <li>Access controls and authentication mechanisms</li>
              <li>SOC 2 Type II compliance</li>
            </ul>
            <p className="text-slate-300 leading-relaxed mt-4">
              While we strive to protect your data, no method of transmission
              over the Internet is 100% secure. We cannot guarantee absolute
              security of your information.
            </p>
          </section>

          {/* Your Rights */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-4">Your Rights</h2>
            <p className="text-slate-300 leading-relaxed">
              Depending on your location, you may have the following rights
              regarding your personal data:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
              <li>
                <strong className="text-white">Access:</strong> Request a copy
                of your personal data
              </li>
              <li>
                <strong className="text-white">Rectification:</strong> Request
                correction of inaccurate data
              </li>
              <li>
                <strong className="text-white">Erasure:</strong> Request
                deletion of your personal data
              </li>
              <li>
                <strong className="text-white">Portability:</strong> Request
                transfer of your data to another service
              </li>
              <li>
                <strong className="text-white">Objection:</strong> Object to
                certain processing of your data
              </li>
              <li>
                <strong className="text-white">Restriction:</strong> Request
                limitation of data processing
              </li>
            </ul>
            <p className="text-slate-300 leading-relaxed mt-4">
              To exercise these rights, please contact us at
              privacy@zenithcryptos.io. We will respond to your request within
              30 days.
            </p>
          </section>

          {/* Data Retention */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-4">
              Data Retention
            </h2>
            <p className="text-slate-300 leading-relaxed">
              We retain your personal information for as long as necessary to
              provide our services and fulfill the purposes outlined in this
              policy. Specifically:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
              <li>Account data is retained while your account is active</li>
              <li>
                Transaction records are kept for 7 years for legal compliance
              </li>
              <li>Usage logs are retained for 90 days</li>
              <li>Marketing preferences are kept until you unsubscribe</li>
            </ul>
          </section>

          {/* International Transfers */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-4">
              International Data Transfers
            </h2>
            <p className="text-slate-300 leading-relaxed">
              Your information may be transferred to and processed in countries
              other than your country of residence. We ensure appropriate
              safeguards are in place, including:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
              <li>
                Standard Contractual Clauses approved by the European Commission
              </li>
              <li>Data processing agreements with all third-party providers</li>
              <li>Compliance with Swiss-US Privacy Shield principles</li>
            </ul>
          </section>

          {/* Children's Privacy */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-4">
              Children's Privacy
            </h2>
            <p className="text-slate-300 leading-relaxed">
              Our Service is not intended for individuals under the age of 18.
              We do not knowingly collect personal information from children. If
              you believe we have collected information from a minor, please
              contact us immediately.
            </p>
          </section>

          {/* Changes to Policy */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-4">
              Changes to This Policy
            </h2>
            <p className="text-slate-300 leading-relaxed">
              We may update this Privacy Policy from time to time. We will
              notify you of any changes by posting the new policy on this page
              and updating the "Last updated" date. For significant changes, we
              will send you an email notification.
            </p>
          </section>

          {/* Contact */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-4">Contact Us</h2>
            <p className="text-slate-300 leading-relaxed">
              If you have questions about this Privacy Policy or our data
              practices, please contact our Data Protection Officer:
            </p>
            <div className="mt-4 flex items-center gap-2 text-teal-400">
              <Mail className="w-4 h-4" />
              <a
                href="mailto:privacy@zenithcryptos.io"
                className="hover:underline"
              >
                privacy@zenithcryptos.io
              </a>
            </div>
            <p className="text-slate-400 mt-4 text-sm">
              Zenith Cryptos AG
              <br />
              Attn: Data Protection Officer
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
