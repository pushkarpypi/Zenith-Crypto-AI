import { createFileRoute } from '@tanstack/react-router'
import { Nav } from '@/components/shared'
import { Footer } from '@/components/landing'
import { Pricing } from '@/components/landing/Pricing'

const APP_URL = 'https://zenithcryptoai.in'

export const Route = createFileRoute('/_public/pricing')({
  head: () => ({
    meta: [
      { title: 'Pricing — Zenith Crypto AI | Lifetime Access from $1' },
      {
        name: 'description',
        content:
          'Simple lifetime pricing. Free tier with ads, Ad-Free for $1, and Premium for $10 — one payment, forever. No monthly fees, no subscriptions.',
      },
      {
        property: 'og:title',
        content: 'Pricing — Zenith Crypto AI | Lifetime Access from $1',
      },
      {
        property: 'og:description',
        content:
          'Pay once, trade forever. Free, Ad-Free ($1), and Premium ($10) lifetime plans. No recurring fees.',
      },
      { property: 'og:url', content: `${APP_URL}/pricing` },
      { name: 'robots', content: 'index, follow' },
    ],
    links: [{ rel: 'canonical', href: `${APP_URL}/pricing` }],
  }),
  component: PricingPage,
})

function PricingPage() {
  return (
    <div className="min-h-screen bg-[#0A0F1C]">
      <Nav />
      <div className="pt-16">
        <Pricing />
      </div>
      <Footer />
    </div>
  )
}
