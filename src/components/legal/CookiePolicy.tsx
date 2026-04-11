import { motion } from 'motion/react'
import {
  Cookie,
  Calendar,
  Mail,
  Settings,
  BarChart3,
  Shield,
  Target,
} from 'lucide-react'

export function CookiePolicy() {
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
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/30 mb-6">
              <Cookie className="w-8 h-8 text-amber-400" />
            </div>
            <h1
              className="text-4xl md:text-5xl font-bold text-white mb-4"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Cookie Policy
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
            <h2 className="text-2xl font-bold text-white mb-4">
              What Are Cookies?
            </h2>
            <p className="text-slate-300 leading-relaxed">
              Cookies are small text files that are stored on your device when
              you visit a website. They help websites remember your preferences,
              understand how you use the site, and provide a better user
              experience. This Cookie Policy explains how Zenith Cryptos uses
              cookies and similar technologies.
            </p>
          </section>

          {/* Types of Cookies */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-6">
              Types of Cookies We Use
            </h2>

            <div className="space-y-6">
              {/* Essential Cookies */}
              <div className="p-4 rounded-xl bg-slate-700/30 border border-slate-600/50">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-teal-500/20">
                    <Shield className="w-5 h-5 text-teal-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      Essential Cookies
                    </h3>
                    <span className="text-xs text-teal-400 bg-teal-500/20 px-2 py-0.5 rounded-full">
                      Required
                    </span>
                  </div>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed">
                  These cookies are necessary for the website to function
                  properly. They enable core functionality such as security,
                  authentication, and session management. You cannot disable
                  these cookies.
                </p>
                <div className="mt-3 text-xs text-slate-500">
                  <strong>Examples:</strong> Session ID, authentication tokens,
                  CSRF protection
                </div>
              </div>

              {/* Functional Cookies */}
              <div className="p-4 rounded-xl bg-slate-700/30 border border-slate-600/50">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-purple-500/20">
                    <Settings className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      Functional Cookies
                    </h3>
                    <span className="text-xs text-purple-400 bg-purple-500/20 px-2 py-0.5 rounded-full">
                      Optional
                    </span>
                  </div>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed">
                  These cookies enable enhanced functionality and
                  personalization. They remember your preferences such as
                  language, timezone, chart settings, and notification
                  preferences.
                </p>
                <div className="mt-3 text-xs text-slate-500">
                  <strong>Examples:</strong> Theme preference, chart timeframe,
                  watchlist settings
                </div>
              </div>

              {/* Analytics Cookies */}
              <div className="p-4 rounded-xl bg-slate-700/30 border border-slate-600/50">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-cyan-500/20">
                    <BarChart3 className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      Analytics Cookies
                    </h3>
                    <span className="text-xs text-cyan-400 bg-cyan-500/20 px-2 py-0.5 rounded-full">
                      Optional
                    </span>
                  </div>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed">
                  These cookies help us understand how visitors interact with
                  our website. They collect information about page views, time
                  spent on pages, and navigation patterns to help us improve our
                  service.
                </p>
                <div className="mt-3 text-xs text-slate-500">
                  <strong>Examples:</strong> Google Analytics, Mixpanel, Hotjar
                </div>
              </div>

              {/* Marketing Cookies */}
              <div className="p-4 rounded-xl bg-slate-700/30 border border-slate-600/50">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-lg bg-amber-500/20">
                    <Target className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      Marketing Cookies
                    </h3>
                    <span className="text-xs text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded-full">
                      Optional
                    </span>
                  </div>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed">
                  These cookies are used to track visitors across websites and
                  display relevant advertisements. They help us measure the
                  effectiveness of our marketing campaigns.
                </p>
                <div className="mt-3 text-xs text-slate-500">
                  <strong>Examples:</strong> Facebook Pixel, Google Ads, Twitter
                  conversion tracking
                </div>
              </div>
            </div>
          </section>

          {/* Cookie List */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-6">
              Specific Cookies We Use
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">
                      Cookie Name
                    </th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">
                      Purpose
                    </th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">
                      Duration
                    </th>
                    <th className="text-left py-3 px-4 text-slate-400 font-medium">
                      Type
                    </th>
                  </tr>
                </thead>
                <tbody className="text-slate-300">
                  <tr className="border-b border-slate-700/50">
                    <td className="py-3 px-4 font-mono text-xs">session_id</td>
                    <td className="py-3 px-4">User authentication</td>
                    <td className="py-3 px-4">Session</td>
                    <td className="py-3 px-4">
                      <span className="text-teal-400">Essential</span>
                    </td>
                  </tr>
                  <tr className="border-b border-slate-700/50">
                    <td className="py-3 px-4 font-mono text-xs">csrf_token</td>
                    <td className="py-3 px-4">Security protection</td>
                    <td className="py-3 px-4">Session</td>
                    <td className="py-3 px-4">
                      <span className="text-teal-400">Essential</span>
                    </td>
                  </tr>
                  <tr className="border-b border-slate-700/50">
                    <td className="py-3 px-4 font-mono text-xs">theme_pref</td>
                    <td className="py-3 px-4">Theme preference</td>
                    <td className="py-3 px-4">1 year</td>
                    <td className="py-3 px-4">
                      <span className="text-purple-400">Functional</span>
                    </td>
                  </tr>
                  <tr className="border-b border-slate-700/50">
                    <td className="py-3 px-4 font-mono text-xs">
                      chart_settings
                    </td>
                    <td className="py-3 px-4">Chart preferences</td>
                    <td className="py-3 px-4">1 year</td>
                    <td className="py-3 px-4">
                      <span className="text-purple-400">Functional</span>
                    </td>
                  </tr>
                  <tr className="border-b border-slate-700/50">
                    <td className="py-3 px-4 font-mono text-xs">_ga</td>
                    <td className="py-3 px-4">Google Analytics ID</td>
                    <td className="py-3 px-4">2 years</td>
                    <td className="py-3 px-4">
                      <span className="text-cyan-400">Analytics</span>
                    </td>
                  </tr>
                  <tr className="border-b border-slate-700/50">
                    <td className="py-3 px-4 font-mono text-xs">_gid</td>
                    <td className="py-3 px-4">Google Analytics session</td>
                    <td className="py-3 px-4">24 hours</td>
                    <td className="py-3 px-4">
                      <span className="text-cyan-400">Analytics</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-mono text-xs">_fbp</td>
                    <td className="py-3 px-4">Facebook tracking</td>
                    <td className="py-3 px-4">3 months</td>
                    <td className="py-3 px-4">
                      <span className="text-amber-400">Marketing</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Managing Cookies */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-4">
              Managing Your Cookie Preferences
            </h2>
            <p className="text-slate-300 leading-relaxed">
              You have several options for managing cookies:
            </p>

            <div className="mt-4 space-y-4">
              <div className="p-4 rounded-lg bg-slate-700/30">
                <h4 className="font-semibold text-white mb-2">
                  Browser Settings
                </h4>
                <p className="text-slate-300 text-sm">
                  Most browsers allow you to control cookies through their
                  settings. You can block all cookies, accept all cookies, or
                  choose to be notified when a cookie is set.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-slate-700/30">
                <h4 className="font-semibold text-white mb-2">
                  Cookie Consent Banner
                </h4>
                <p className="text-slate-300 text-sm">
                  When you first visit our site, you can choose which categories
                  of cookies to accept through our cookie consent banner. You
                  can change these preferences at any time.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-slate-700/30">
                <h4 className="font-semibold text-white mb-2">Opt-Out Links</h4>
                <p className="text-slate-300 text-sm">
                  For third-party analytics and advertising cookies, you can use
                  these opt-out tools:
                </p>
                <ul className="list-disc list-inside text-slate-400 text-sm mt-2 space-y-1">
                  <li>
                    <a
                      href="https://tools.google.com/dlpage/gaoptout"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teal-400 hover:underline"
                    >
                      Google Analytics Opt-out
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.facebook.com/settings?tab=ads"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teal-400 hover:underline"
                    >
                      Facebook Ad Preferences
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://optout.networkadvertising.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teal-400 hover:underline"
                    >
                      Network Advertising Initiative Opt-out
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
              <p className="text-amber-400 text-sm">
                <strong>Note:</strong> Disabling certain cookies may affect the
                functionality of our website. Essential cookies cannot be
                disabled as they are required for the site to work properly.
              </p>
            </div>
          </section>

          {/* Third-Party Cookies */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-4">
              Third-Party Cookies
            </h2>
            <p className="text-slate-300 leading-relaxed">
              Some cookies on our site are set by third-party services. These
              include:
            </p>
            <ul className="list-disc list-inside text-slate-300 mt-4 space-y-2">
              <li>
                <strong className="text-white">Google Analytics:</strong> For
                website analytics and performance monitoring
              </li>
              <li>
                <strong className="text-white">Stripe:</strong> For secure
                payment processing
              </li>
              <li>
                <strong className="text-white">Intercom:</strong> For customer
                support chat functionality
              </li>
              <li>
                <strong className="text-white">Cloudflare:</strong> For security
                and performance optimization
              </li>
            </ul>
            <p className="text-slate-300 leading-relaxed mt-4">
              These third parties have their own privacy policies governing the
              use of cookies. We encourage you to review their policies for more
              information.
            </p>
          </section>

          {/* Updates */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-4">
              Updates to This Policy
            </h2>
            <p className="text-slate-300 leading-relaxed">
              We may update this Cookie Policy from time to time to reflect
              changes in our practices or for legal, operational, or regulatory
              reasons. We will notify you of any material changes by posting the
              updated policy on our website.
            </p>
          </section>

          {/* Contact */}
          <section className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50">
            <h2 className="text-2xl font-bold text-white mb-4">Contact Us</h2>
            <p className="text-slate-300 leading-relaxed">
              If you have questions about our use of cookies, please contact us:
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
          </section>
        </motion.div>
      </div>
    </div>
  )
}
