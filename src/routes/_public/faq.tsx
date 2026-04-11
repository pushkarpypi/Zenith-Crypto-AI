import { createFileRoute } from '@tanstack/react-router'
import { FAQ } from '@/components/legal'
import { Nav } from '@/components/shared'
import { Footer } from '@/components/landing'

const APP_URL = 'https://zenithcryptoai.in'

export const Route = createFileRoute('/_public/faq')({
  head: () => ({
    meta: [
      { title: 'FAQ — Zenith Crypto AI | Trading Signals Help' },
      {
        name: 'description',
        content:
          'Frequently asked questions about Zenith Crypto AI trading signals, pricing, paper trading terminal, Telegram alerts, and account management.',
      },
      { property: 'og:title', content: 'FAQ — Zenith Crypto AI' },
      {
        property: 'og:description',
        content:
          'Everything you need to know about Zenith Crypto AI — signals, plans, paper trading, and more.',
      },
      { property: 'og:url', content: `${APP_URL}/faq` },
      { name: 'robots', content: 'index, follow' },
    ],
    links: [{ rel: 'canonical', href: `${APP_URL}/faq` }],
  }),
  component: FAQPage,
})

function FAQPage() {
  return (
    <div className="min-h-screen bg-[#0A0F1C]">
      <Nav />
      <div className="pt-16">
        <FAQ />
      </div>
      <Footer />
    </div>
  )
}
