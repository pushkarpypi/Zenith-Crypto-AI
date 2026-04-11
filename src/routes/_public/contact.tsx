import { createFileRoute } from '@tanstack/react-router'
import { ContactUs } from '@/components/legal'
import { Nav } from '@/components/shared'
import { Footer } from '@/components/landing'

const APP_URL = 'https://zenithcryptoai.in'

export const Route = createFileRoute('/_public/contact')({
  head: () => ({
    meta: [
      { title: 'Contact Us — Zenith Crypto AI' },
      {
        name: 'description',
        content:
          'Get in touch with the Zenith Crypto AI team. We are here to help with signals, billing, and technical support.',
      },
      { property: 'og:title', content: 'Contact Us — Zenith Crypto AI' },
      {
        property: 'og:description',
        content:
          'Contact the Zenith Crypto AI support team for help with trading signals, billing, and technical support.',
      },
      { property: 'og:url', content: `${APP_URL}/contact` },
      { name: 'robots', content: 'index, follow' },
    ],
    links: [{ rel: 'canonical', href: `${APP_URL}/contact` }],
  }),
  component: ContactPage,
})

function ContactPage() {
  return (
    <div className="min-h-screen bg-[#0A0F1C]">
      <Nav />
      <div className="pt-16">
        <ContactUs />
      </div>
      <Footer />
    </div>
  )
}
