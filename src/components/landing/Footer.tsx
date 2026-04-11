import { Link } from '@tanstack/react-router'
import {
  Twitter,
  MessageCircle,
  Youtube,
  Linkedin,
  Mail,
  Shield,
  AlertTriangle,
  Heart,
} from 'lucide-react'

const footerLinks = {
  platform: {
    title: 'Platform',
    links: [
      { label: 'Signals Dashboard', href: '/dashboard' },
      { label: 'Pro Trading Terminal', href: '/dashboard' },
      { label: 'AI Signal Generator', href: '/dashboard' },
      { label: 'Community Forum', href: '/dashboard' },
    ],
  },
  company: {
    title: 'Company',
    links: [
      { label: 'About Us', href: '/about' },
      { label: 'Pricing', href: '/pricing' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  legal: {
    title: 'Legal',
    links: [
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Risk Disclosure', href: '/risk' },
      { label: 'Cookie Policy', href: '/cookies' },
      { label: 'Refund Policy', href: '/refunds' },
    ],
  },
}

const socialLinks = [
  { icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
  {
    icon: MessageCircle,
    href: 'https://t.me/ZenithCryptos',
    label: 'Telegram',
  },
  { icon: Youtube, href: 'https://youtube.com', label: 'YouTube' },
  { icon: Linkedin, href: 'https://linkedin.com', label: 'LinkedIn' },
]

export function Footer() {
  return (
    <footer className="bg-[#080B14] border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand column */}
          <div className="col-span-2">
            <div className="mb-6">
              <h3
                className="text-2xl font-bold text-white"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                <span className="text-teal-400">Z</span>enith Cryptos
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Transparent Multi-Asset Signals
              </p>
            </div>
            <p className="text-sm text-slate-400 mb-6 max-w-xs leading-relaxed">
              Professional-grade trading signals backed by verified performance
              and in-depth AI analysis. Built for traders who value transparency
              and precision.
            </p>
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-lg bg-slate-800/50 border border-slate-700/50 text-slate-400 hover:text-teal-400 hover:border-teal-500/50 transition-all"
                  aria-label={social.label}
                >
                  <social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.values(footerLinks).map((section) => (
            <div key={section.title}>
              <h4 className="font-semibold text-white mb-4 text-sm">
                {section.title}
              </h4>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="text-sm text-slate-400 hover:text-teal-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Risk disclaimer */}
      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/5 border border-amber-500/10">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-slate-500 leading-relaxed">
              <span className="text-amber-400 font-medium">Risk Warning:</span>{' '}
              Trading cryptocurrencies, forex, and commodities involves
              substantial risk of loss. Past performance does not guarantee
              future results. Never invest more than you can afford to lose. Our
              signals are for educational purposes only and do not constitute
              financial advice. Always do your own research and consult a
              licensed financial advisor before making investment decisions.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-6 text-xs text-slate-500">
              <span>© 2025 Zenith Cryptos. All rights reserved.</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-teal-500" />
                <span>SOC 2 Compliant</span>
              </div>
              <div className="w-px h-3 bg-slate-700" />
              <div className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                <a
                  href="mailto:support@zenithcryptos.io"
                  className="hover:text-teal-400 transition-colors"
                >
                  support@zenithcryptos.io
                </a>
              </div>
              <div className="w-px h-3 bg-slate-700" />
              <div className="flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-rose-400" />
                <span>Built with passion</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
