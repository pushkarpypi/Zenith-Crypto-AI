import { createFileRoute } from '@tanstack/react-router'
import { RefundPolicy } from '@/components/legal'
import { Nav } from '@/components/shared'
import { Footer } from '@/components/landing'

export const Route = createFileRoute('/_public/refunds')({
  component: RefundsPage,
})

function RefundsPage() {
  return (
    <div className="min-h-screen bg-[#0A0F1C]">
      <Nav />
      <RefundPolicy />
      <Footer />
    </div>
  )
}
