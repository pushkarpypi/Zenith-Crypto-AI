import { createFileRoute } from '@tanstack/react-router'
import { Nav } from '@/components/shared/index'
import { AdBanner } from '@/components/shared/AdBanner'
import { Hero } from '@/components/landing/Hero'
import { LiveTicker } from '@/components/landing/LiveTicker'
import { TrustBar } from '@/components/landing/TrustBar'
import { PriceChart } from '@/components/landing/PriceChart'
import { Features } from '@/components/landing/Features'
import { Performance } from '@/components/landing/Performance'
import { AssetClasses } from '@/components/landing/AssetClasses'
import { CreatorMessage } from '@/components/landing/CreatorMessage'
import { Pricing } from '@/components/landing/Pricing'
import { Testimonials } from '@/components/landing/Testimonials'
import { CTA } from '@/components/landing/CTA'
import { Footer } from '@/components/landing/index'

export const Route = createFileRoute('/_public/')({
  component: LandingPage,
})

function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0A0F1C]">
      <Nav />
      <Hero />
      <LiveTicker />
      <TrustBar />
      {/* Non-intrusive ad between hero and charts */}
      <div className="max-w-5xl mx-auto px-6 py-4">
        <AdBanner slot="1234567890" format="horizontal" />
      </div>
      <PriceChart />
      <Features />
      <Performance />
      <AssetClasses />
      <CreatorMessage />
      {/* Ad between creator message and pricing */}
      <div className="max-w-5xl mx-auto px-6 py-4">
        <AdBanner slot="0987654321" format="horizontal" />
      </div>
      <Pricing />
      <Testimonials />
      <CTA />
      <Footer />
    </div>
  )
}
