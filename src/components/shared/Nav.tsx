import { useState, useEffect } from 'react'
import { Link } from '@tanstack/react-router'
import { motion, AnimatePresence } from 'motion/react'
import { Menu, X, Bell, HelpCircle, Info, Mail, Tag, Shield, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/use-auth'

const navItems = [
  { label: 'Signals', href: '/dashboard', icon: Bell },
  { label: 'Token X-Ray', href: '/xray', icon: Shield },
  { label: 'Pricing', href: '/#pricing', icon: Tag, anchor: true },
  { label: 'About', href: '/about', icon: Info },
  { label: 'FAQ', href: '/faq', icon: HelpCircle },
  { label: 'Contact', href: '/contact', icon: Mail },
]

import { useSubscription } from '@/hooks/use-subscription'
import { usePaywall } from '@/hooks/use-paywall'

export function Nav() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { currentUser } = useAuth()
  const { data: subData } = useSubscription()
  const { openPaywall } = usePaywall()

  const currentTier = subData?.tier ?? 'free'
  const isPro = currentTier === 'premium'

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handlePricingClick = (
    e: React.MouseEvent,
    item: (typeof navItems)[0],
  ) => {
    if (item.anchor) {
      e.preventDefault()
      const el = document.getElementById('pricing')
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
      } else {
        window.location.href = '/#pricing'
      }
      setIsMobileMenuOpen(false)
    }
  }

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-[#0A0F1C]/90 backdrop-blur-xl border-b border-slate-800'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center">
                <span
                  className="text-black font-bold text-lg"
                  style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  Z
                </span>
              </div>
              <span
                className="text-xl font-bold text-white hidden sm:block"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Zenith Cryptos
              </span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden lg:flex items-center gap-1">
              {navItems.map((item) =>
                item.anchor ? (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={(e) => handlePricingClick(e, item)}
                    className="text-sm text-slate-300 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-slate-800/50 cursor-pointer"
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.label}
                    to={item.href}
                    className="text-sm text-slate-300 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-slate-800/50"
                  >
                    {item.label}
                  </Link>
                ),
              )}
            </div>

            {/* Desktop CTA */}
            <div className="hidden lg:flex items-center gap-3">
              {currentUser ? (
                <div className="flex items-center gap-3">
                  {!isPro && (
                    <Button 
                      onClick={() => openPaywall('nav_desktop')}
                      className="bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-black font-bold border-0"
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      Go Pro
                    </Button>
                  )}
                  <Link to="/dashboard">
                    <Button variant="outline" className="border-slate-700 text-slate-300 hover:bg-slate-800">
                      Dashboard
                    </Button>
                  </Link>
                </div>
              ) : (
                <>
                  <Link to="/sign-in">
                    <Button
                      variant="ghost"
                      className="text-slate-300 hover:text-white hover:bg-slate-800"
                    >
                      Sign In
                    </Button>
                  </Link>
                  <Link to="/sign-up">
                    <Button className="bg-teal-500 hover:bg-teal-400 text-black font-semibold">
                      Get Started Free
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-slate-400 hover:text-white"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <div className="absolute top-16 left-0 right-0 bg-[#0A0F1C] border-b border-slate-800 p-6">
              <div className="space-y-2">
                {navItems.map((item) =>
                  item.anchor ? (
                    <a
                      key={item.label}
                      href={item.href}
                      onClick={(e) => handlePricingClick(e, item)}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
                    >
                      <item.icon className="w-5 h-5 text-teal-400" />
                      <span>{item.label}</span>
                    </a>
                  ) : (
                    <Link
                      key={item.label}
                      to={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                    >
                      <item.icon className="w-5 h-5 text-teal-400" />
                      <span>{item.label}</span>
                    </Link>
                  ),
                )}

                <div className="pt-4 border-t border-slate-800 space-y-3">
                  {currentUser ? (
                    <>
                      {!isPro && (
                        <Button
                          onClick={() => {
                            setIsMobileMenuOpen(false)
                            openPaywall('nav_mobile')
                          }}
                          className="w-full bg-gradient-to-r from-teal-400 to-cyan-500 text-black font-bold h-12"
                        >
                          <Sparkles className="w-4 h-4 mr-2" />
                          Upgrade to Pro
                        </Button>
                      )}
                      <Link
                        to="/dashboard"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <Button variant="outline" className="w-full border-slate-700 text-white h-12">
                          Dashboard
                        </Button>
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/sign-in"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <Button
                          variant="outline"
                          className="w-full border-slate-700 text-white"
                        >
                          Sign In
                        </Button>
                      </Link>
                      <Link
                        to="/sign-up"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <Button className="w-full bg-teal-500 hover:bg-teal-400 text-black font-semibold">
                          Get Started Free
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
