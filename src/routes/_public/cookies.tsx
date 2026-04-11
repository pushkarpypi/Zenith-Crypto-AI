import { createFileRoute } from '@tanstack/react-router'
import { CookiePolicy } from '@/components/legal'
import { Nav } from '@/components/shared'
import { Footer } from '@/components/landing'

export const Route = createFileRoute('/_public/cookies')({
  component: CookiesPage,
})

function CookiesPage() {
  return (
    <div className="min-h-screen bg-[#0A0F1C]">
      <Nav />
      <CookiePolicy />
      <Footer />
    </div>
  )
}
