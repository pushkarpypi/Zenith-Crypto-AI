import { createFileRoute } from '@tanstack/react-router'
import { TermsOfService } from '@/components/legal'
import { Nav } from '@/components/shared'
import { Footer } from '@/components/landing'

export const Route = createFileRoute('/_public/terms')({
  component: TermsPage,
})

function TermsPage() {
  return (
    <div className="min-h-screen bg-[#0A0F1C]">
      <Nav />
      <TermsOfService />
      <Footer />
    </div>
  )
}
