import { createFileRoute } from '@tanstack/react-router'
import { AboutUs } from '@/components/legal'
import { Nav } from '@/components/shared'
import { Footer } from '@/components/landing'

const APP_URL = 'https://zenithcryptoai.in'

export const Route = createFileRoute('/_public/about')({
  head: () => ({
    meta: [
      { title: 'About Us — Zenith Crypto AI | AI Trading Signals' },
      {
        name: 'description',
        content:
          'Learn about Zenith Crypto AI — our mission to democratize professional AI-powered trading signals for crypto, forex, gold and silver. Transparent, verified performance.',
      },
      { property: 'og:title', content: 'About Us — Zenith Crypto AI' },
      {
        property: 'og:description',
        content:
          'Who we are and why we built Zenith Crypto AI — transparent AI-powered trading signals for everyone.',
      },
      { property: 'og:url', content: `${APP_URL}/about` },
      { name: 'robots', content: 'index, follow' },
    ],
    links: [{ rel: 'canonical', href: `${APP_URL}/about` }],
  }),
  component: AboutPage,
})

function AboutPage() {
  return (
    <div className="min-h-screen bg-[#0A0F1C]">
      <Nav />
      <div className="pt-16">
        <AboutUs />
      </div>
      <Footer />
    </div>
  )
}
