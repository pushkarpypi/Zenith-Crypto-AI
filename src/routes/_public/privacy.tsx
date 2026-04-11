import { createFileRoute } from '@tanstack/react-router'
import { PrivacyPolicy } from '@/components/legal'
import { Nav } from '@/components/shared'
import { Footer } from '@/components/landing'

export const Route = createFileRoute('/_public/privacy')({
  component: PrivacyPage,
})

function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#0A0F1C]">
      <Nav />
      <PrivacyPolicy />
      <Footer />
    </div>
  )
}
